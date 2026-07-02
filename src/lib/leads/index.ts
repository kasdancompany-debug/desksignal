import { CRM_LEAD_RECORDS } from "./records";
import type { CrmLead, LeadCrmStatus } from "./types";

export type { CrmLead, LeadCrmStatus } from "./types";
export { LEAD_STATUS_LABELS } from "./types";

export function getCrmLeads(): CrmLead[] {
  return [...CRM_LEAD_RECORDS].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getLeadSources(leads: CrmLead[]): string[] {
  return [...new Set(leads.map((l) => l.source))].sort();
}

export function filterLeads(
  leads: CrmLead[],
  opts: {
    query?: string;
    status?: LeadCrmStatus | "all";
    source?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): CrmLead[] {
  const q = opts.query?.trim().toLowerCase() ?? "";

  return leads.filter((lead) => {
    if (opts.status && opts.status !== "all" && lead.status !== opts.status) {
      return false;
    }
    if (opts.source && opts.source !== "all" && lead.source !== opts.source) {
      return false;
    }
    if (opts.dateFrom) {
      const from = new Date(opts.dateFrom).getTime();
      if (new Date(lead.createdAt).getTime() < from) return false;
    }
    if (opts.dateTo) {
      const to = new Date(opts.dateTo + "T23:59:59").getTime();
      if (new Date(lead.createdAt).getTime() > to) return false;
    }
    if (!q) return true;

    const haystack = [
      lead.firstName,
      lead.lastName,
      lead.email,
      lead.phone,
      lead.source,
      lead.vehicleInterest,
      lead.salesperson,
      lead.status,
      lead.lostReason ?? "",
      lead.notes ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}
