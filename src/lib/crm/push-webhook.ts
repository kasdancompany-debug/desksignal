import type { CrmLeadRecord } from "./types";

export interface WebhookPushResult {
  success: boolean;
  status: number;
  response?: unknown;
  error?: string;
}

export async function pushLeadsToWebhook(
  leads: CrmLeadRecord[],
  webhookUrl: string
): Promise<WebhookPushResult> {
  const payload = {
    source: "signaldesk",
    exportedAt: new Date().toISOString(),
    leadCount: leads.length,
    leads,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "SignalDesk-CRM-Push/1.0",
        ...(process.env.CRM_WEBHOOK_SECRET
          ? { "X-SignalDesk-Secret": process.env.CRM_WEBHOOK_SECRET }
          : {}),
      },
      body: JSON.stringify(payload),
    });

    let responseBody: unknown;
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      responseBody = await response.json().catch(() => null);
    } else {
      responseBody = await response.text().catch(() => null);
    }

    return {
      success: response.ok,
      status: response.status,
      response: responseBody,
      error: response.ok ? undefined : `Webhook returned ${response.status}`,
    };
  } catch (error) {
    return {
      success: false,
      status: 0,
      error: error instanceof Error ? error.message : "Webhook request failed",
    };
  }
}
