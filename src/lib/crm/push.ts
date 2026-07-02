import { createAdminClient } from "@/lib/supabase/admin";
import { collectHotLeads } from "./collect-leads";
import { exportLeadsToAdf } from "./export-adf";
import { exportLeadsToCsv } from "./export-csv";
import { pushLeadsToWebhook } from "./push-webhook";
import type { CrmExportFormat, CrmPushResult } from "./types";

export async function pushCrmLeads(
  format: CrmExportFormat,
  webhookUrl?: string
): Promise<CrmPushResult> {
  const leads = await collectHotLeads();

  if (leads.length === 0) {
    return {
      format,
      leadCount: 0,
      success: false,
      message: "No hot leads available to export.",
    };
  }

  const timestamp = new Date().toISOString().slice(0, 10);

  if (format === "csv") {
    const content = exportLeadsToCsv(leads);
    await logPush("csv", leads.length, "success", { format: "csv" });

    return {
      format,
      leadCount: leads.length,
      success: true,
      message: `Exported ${leads.length} hot leads to CSV.`,
      content,
      filename: `signaldesk-hot-leads-${timestamp}.csv`,
    };
  }

  if (format === "adf") {
    const content = exportLeadsToAdf(leads);
    await logPush("adf_xml", leads.length, "success", { format: "adf" });

    return {
      format,
      leadCount: leads.length,
      success: true,
      message: `Exported ${leads.length} hot leads to ADF XML.`,
      content,
      filename: `signaldesk-hot-leads-${timestamp}.xml`,
    };
  }

  const targetUrl = webhookUrl ?? process.env.CRM_WEBHOOK_URL;
  if (!targetUrl) {
    return {
      format,
      leadCount: leads.length,
      success: false,
      message: "Webhook URL is required. Set CRM_WEBHOOK_URL or pass webhookUrl.",
    };
  }

  const result = await pushLeadsToWebhook(leads, targetUrl);
  await logPush(
    "webhook",
    leads.length,
    result.success ? "success" : "failed",
    { webhookUrl: targetUrl, status: result.status },
    result.error
  );

  return {
    format,
    leadCount: leads.length,
    success: result.success,
    message: result.success
      ? `Pushed ${leads.length} hot leads to CRM webhook.`
      : result.error ?? "Webhook push failed.",
    webhookStatus: result.status,
  };
}

async function logPush(
  crmSystem: string,
  leadCount: number,
  status: "success" | "failed",
  payload: Record<string, unknown>,
  errorMessage?: string
) {
  const supabase = createAdminClient();
  if (!supabase) return;

  const { error } = await supabase.from("crm_push_logs").insert({
    dealership_id: "00000000-0000-0000-0000-000000000001",
    crm_system: crmSystem,
    status,
    payload: { ...payload, leadCount },
    response: status === "success" ? { ok: true } : {},
    error_message: errorMessage,
  });

  if (error) {
    // Placeholder dealership id may not exist without seed data
  }
}
