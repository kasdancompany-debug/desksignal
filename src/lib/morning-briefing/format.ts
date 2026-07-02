import type { MorningBriefing } from "./types";

function formatReportDate(isoDate: string): string {
  const date = new Date(isoDate + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatBriefingSms(briefing: MorningBriefing): string {
  const { stats, recipientName, topVehicle, coolingVehicle, recommendation } =
    briefing;

  return [
    `Good Morning ${recipientName}`,
    "",
    "Yesterday:",
    "",
    `${stats.visitors} Visitors`,
    `${stats.vehicleDetailViews} Vehicle Detail Views`,
    `${stats.hotShoppers} Hot Shoppers`,
    `${stats.financeLeads} Finance Leads`,
    `${stats.formStarts} Form Starts`,
    "",
    "Top Vehicle:",
    topVehicle.label,
    "",
    "Cooling Vehicle:",
    coolingVehicle.label,
    "",
    "Recommendation:",
    recommendation.text,
  ].join("\n");
}

export function formatBriefingEmailSubject(briefing: MorningBriefing): string {
  return `SignalDesk Morning Briefing — ${formatReportDate(briefing.reportDate)}`;
}

export function formatBriefingEmail(briefing: MorningBriefing): string {
  const { stats, recipientName, dealershipName, topVehicle, coolingVehicle, recommendation, reportDate } =
    briefing;

  const dateLabel = formatReportDate(reportDate);

  return [
    `Good Morning ${recipientName},`,
    "",
    `Here is your SignalDesk morning briefing for ${dealershipName} (${dateLabel} activity):`,
    "",
    "YESTERDAY AT A GLANCE",
    `• ${stats.visitors} Visitors`,
    `• ${stats.vehicleDetailViews} Vehicle Detail Views`,
    `• ${stats.hotShoppers} Hot Shoppers`,
    `• ${stats.financeLeads} Finance Leads`,
    `• ${stats.formStarts} Form Starts`,
    "",
    "INVENTORY SIGNALS",
    `Top Vehicle: ${topVehicle.label}`,
    `Cooling Vehicle: ${coolingVehicle.label}`,
    "",
    "TODAY'S RECOMMENDATION",
    recommendation.text,
    "",
    "—",
    "Sent by SignalDesk · Lone Star Motors",
    "Reply STOP to unsubscribe from morning briefings.",
  ].join("\n");
}
