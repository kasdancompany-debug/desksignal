import { NextResponse } from "next/server";
import {
  formatReportEmail,
  formatReportEmailSubject,
  formatReportPlainText,
  getDailyManagerReport,
} from "@/lib/daily-manager-report";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";
  const recipient = searchParams.get("recipient") ?? "Rob";

  const report = getDailyManagerReport(recipient);

  if (format === "text") {
    return new NextResponse(formatReportPlainText(report), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (format === "email") {
    const body = formatReportEmail(report);
    const subject = formatReportEmailSubject(report);
    return new NextResponse(`Subject: ${subject}\n\n${body}`, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return NextResponse.json(report);
}
