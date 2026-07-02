import type { CrmLeadRecord } from "./types";

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function prospectXml(lead: CrmLeadRecord): string {
  const requestDate = new Date().toISOString();
  const contactName = lead.contactName ?? `Visitor ${lead.visitorId}`;
  const comments = [
    lead.summary,
    lead.utmSource ? `UTM Source: ${lead.utmSource}` : "",
    lead.utmCampaign ? `UTM Campaign: ${lead.utmCampaign}` : "",
    lead.sourceUrl ? `Source URL: ${lead.sourceUrl}` : "",
    `Lead Score: ${lead.leadScore}/100 (${lead.leadTier})`,
    "Events:",
    ...lead.eventsTimeline.map(
      (e) => `- ${e.timestamp} ${e.type}: ${e.description ?? ""}`
    ),
  ]
    .filter(Boolean)
    .join("\n");

  return `  <prospect status="new">
    <id source="SignalDesk">${xmlEscape(lead.id)}</id>
    <requestdate>${requestDate}</requestdate>
    <vehicle interest="buy" status="used">
      ${lead.year ? `<year>${lead.year}</year>` : ""}
      ${lead.make ? `<make>${xmlEscape(lead.make)}</make>` : ""}
      ${lead.model ? `<model>${xmlEscape(lead.model)}</model>` : ""}
      ${lead.vin ? `<vin>${xmlEscape(lead.vin)}</vin>` : ""}
      <comments>${xmlEscape(lead.vehicleOfInterest)}</comments>
    </vehicle>
    <customer>
      <contact primarycontact="1">
        <name part="full" type="individual">${xmlEscape(contactName)}</name>
        ${lead.contactEmail ? `<email>${xmlEscape(lead.contactEmail)}</email>` : ""}
        ${lead.contactPhone ? `<phone type="voice">${xmlEscape(lead.contactPhone)}</phone>` : ""}
      </contact>
      <comments>${xmlEscape(comments)}</comments>
    </customer>
    <vendor>
      <vendorname>${xmlEscape(lead.dealership)}</vendorname>
      <url>${xmlEscape(lead.sourceUrl ?? "")}</url>
    </vendor>
    <provider>
      <name part="full" type="business">SignalDesk</name>
      <service>Lead Intelligence</service>
      <url>https://signaldesk.io</url>
      <email>leads@signaldesk.io</email>
      <phone type="voice">555-0100</phone>
      <contact primarycontact="1">
        <name part="full" type="individual">SignalDesk CRM Export</name>
        <email>leads@signaldesk.io</email>
        <phone type="voice">555-0100</phone>
      </contact>
    </provider>
  </prospect>`;
}

export function exportLeadsToAdf(leads: CrmLeadRecord[]): string {
  const prospects = leads.map(prospectXml).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<?adf version="1.0"?>
<adf>
${prospects}
</adf>`;
}
