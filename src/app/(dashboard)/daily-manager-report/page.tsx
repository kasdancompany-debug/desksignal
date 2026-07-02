import { getDailyManagerReport } from "@/lib/daily-manager-report";
import { DailyManagerReportClient } from "@/components/daily-manager-report/daily-manager-report-client";

export const metadata = {
  title: "Daily Manager Report",
};

export default function DailyManagerReportPage() {
  const report = getDailyManagerReport("Rob");

  return <DailyManagerReportClient initialReport={report} />;
}
