"use client";

import { useMemo, useState } from "react";
import {
  Car,
  ClipboardList,
  DollarSign,
  FileText,
  Mail,
  Megaphone,
  TrendingDown,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { DailyManagerReport, ReportSection } from "@/lib/daily-manager-report/types";
import {
  formatReportEmail,
  formatReportEmailSubject,
  formatReportPlainText,
} from "@/lib/daily-manager-report/format";
import { CopyBriefingButton } from "@/components/morning-briefing/copy-briefing-button";
import { cn } from "@/lib/utils";

interface DailyManagerReportClientProps {
  initialReport: DailyManagerReport;
}

const SECTION_ICONS: Record<ReportSection["id"], React.ElementType> = {
  executive_summary: FileText,
  traffic: Users,
  inventory_interest: Car,
  lead_quality: ClipboardList,
  lost_opportunities: TrendingDown,
  marketing_performance: Megaphone,
};

function formatReportDate(isoDate: string): string {
  const date = new Date(isoDate + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function ReportSectionBlock({ section }: { section: ReportSection }) {
  const Icon = SECTION_ICONS[section.id];

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2 border-b border-border/60 pb-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-bold tracking-wide uppercase">
          {section.title}
        </h2>
      </div>
      <div className="space-y-3">
        {section.paragraphs.map((paragraph, i) => (
          <p key={i} className="text-[15px] leading-relaxed text-foreground/90">
            {paragraph}
          </p>
        ))}
      </div>
      {section.bullets && section.bullets.length > 0 && (
        <ul className="mt-2 space-y-1.5 rounded-lg border border-border/50 bg-muted/30 px-4 py-3">
          {section.bullets.map((bullet) => (
            <li
              key={bullet}
              className="flex items-start gap-2 text-sm text-muted-foreground"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {bullet}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DailyManagerReportClient({
  initialReport,
}: DailyManagerReportClientProps) {
  const [recipientName, setRecipientName] = useState(initialReport.recipientName);

  const report = useMemo(
    () => ({
      ...initialReport,
      recipientName: recipientName.trim() || "Rob",
    }),
    [initialReport, recipientName]
  );

  const plainText = formatReportPlainText(report);
  const email = formatReportEmail(report);
  const emailSubject = formatReportEmailSubject(report);
  const fullEmail = `Subject: ${emailSubject}\n\n${email}`;

  const executive = report.sections.find((s) => s.id === "executive_summary");
  const bodySections = report.sections.filter((s) => s.id !== "executive_summary");

  return (
    <>
      <PageHeader
        title="Daily Manager Report"
        description="Automated executive summary — plain English your GM can read in 3 minutes"
        badge="Auto · 7:00 AM daily"
        actions={
          <div className="flex flex-wrap gap-2">
            <CopyBriefingButton text={plainText} label="Copy Report" />
            <CopyBriefingButton text={fullEmail} label="Copy Email" variant="secondary" />
          </div>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <Card className="border-border/60">
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Automated Report
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {report.dealershipName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatReportDate(report.reportDate)}
                  </p>
                </div>
                <div className="w-full sm:w-auto sm:min-w-[200px]">
                  <Label htmlFor="gm-name">GM / Recipient</Label>
                  <Input
                    id="gm-name"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Rob"
                    className="mt-1.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Visitors", value: report.metrics.visitors },
              { label: "Hot Shoppers", value: report.metrics.hotShoppers },
              { label: "Form Starts", value: report.metrics.formStarts },
              {
                label: "Lost Gross",
                value: `$${Math.round(report.metrics.lostRevenueEstimate / 1000)}k`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-border/60 bg-card px-3 py-2.5 text-center"
              >
                <p className="text-lg font-bold tabular-nums">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <article
          className={cn(
            "mx-auto max-w-3xl overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm",
            "print:shadow-none print:border-none"
          )}
        >
          <header className="border-b border-border/60 bg-muted/20 px-8 py-6">
            <p className="text-xs font-bold tracking-[0.2em] text-muted-foreground">
              DAILY MANAGER REPORT
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight">
              Good morning, {report.recipientName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-foreground/80">
              {report.headline}
            </p>
          </header>

          <div className="space-y-8 px-8 py-8">
            {executive && <ReportSectionBlock section={executive} />}

            {bodySections.map((section) => (
              <ReportSectionBlock key={section.id} section={section} />
            ))}

            <section className="space-y-3">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-bold tracking-wide uppercase">
                  Priority Actions for Today
                </h2>
              </div>
              <ol className="space-y-3">
                {report.priorityActions.map((action, i) => (
                  <li
                    key={action}
                    className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3"
                  >
                    <Badge
                      variant="secondary"
                      className="h-6 w-6 shrink-0 justify-center rounded-full p-0 font-bold"
                    >
                      {i + 1}
                    </Badge>
                    <p className="text-[15px] leading-relaxed">{action}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <footer className="border-t border-border/60 bg-muted/20 px-8 py-4">
            <p className="text-xs text-muted-foreground">
              Generated by SignalDesk · Confidential — {report.dealershipName}{" "}
              internal use only
            </p>
          </footer>
        </article>

        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Automated delivery</p>
                <p className="text-sm text-muted-foreground">
                  This report is generated every morning at 7:00 AM and emailed to
                  your management team. Data reflects yesterday&apos;s website
                  activity.
                </p>
              </div>
            </div>
            <CopyBriefingButton text={fullEmail} label="Copy Email" />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
