import type { CrmLeadRecord } from "./types";

function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function timelineToString(events: CrmLeadRecord["eventsTimeline"]): string {
  return events
    .map((e) => `${e.timestamp}|${e.type}|${e.description ?? ""}`)
    .join("; ");
}

export function exportLeadsToCsv(leads: CrmLeadRecord[]): string {
  const headers = [
    "dealership",
    "visitor_id",
    "contact_name",
    "contact_email",
    "contact_phone",
    "vehicle_of_interest",
    "vin",
    "year",
    "make",
    "model",
    "lead_score",
    "lead_tier",
    "summary",
    "source_url",
    "utm_source",
    "utm_campaign",
    "events_timeline",
  ];

  const rows = leads.map((lead) =>
    [
      lead.dealership,
      lead.visitorId,
      lead.contactName ?? "",
      lead.contactEmail ?? "",
      lead.contactPhone ?? "",
      lead.vehicleOfInterest,
      lead.vin ?? "",
      lead.year?.toString() ?? "",
      lead.make ?? "",
      lead.model ?? "",
      lead.leadScore.toString(),
      lead.leadTier,
      lead.summary,
      lead.sourceUrl ?? "",
      lead.utmSource ?? "",
      lead.utmCampaign ?? "",
      timelineToString(lead.eventsTimeline),
    ]
      .map(escapeCsv)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}
