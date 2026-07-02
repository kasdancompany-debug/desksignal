import { dealershipSettings } from "@/lib/placeholder-data";
import { gatherDailyMetrics } from "./gather";
import {
  buildHeadline,
  buildPriorityActions,
  buildReportSections,
} from "./narrative";
import type { DailyManagerReport } from "./types";

export type { DailyManagerReport, ReportSection } from "./types";
export {
  formatReportPlainText,
  formatReportEmail,
  formatReportEmailSubject,
} from "./format";

export function getDailyManagerReport(
  recipientName = "Rob"
): DailyManagerReport {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const reportDate = yesterday.toISOString().slice(0, 10);

  const metrics = gatherDailyMetrics();
  const sections = buildReportSections(metrics);
  const priorityActions = buildPriorityActions(metrics);

  return {
    reportDate,
    generatedAt: new Date().toISOString(),
    dealershipName: dealershipSettings.name,
    recipientName,
    headline: buildHeadline(metrics),
    metrics,
    sections,
    priorityActions,
  };
}
