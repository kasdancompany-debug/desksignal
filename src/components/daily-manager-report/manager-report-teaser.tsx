import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DailyManagerReport } from "@/lib/daily-manager-report/types";

interface ManagerReportTeaserProps {
  report: DailyManagerReport;
}

export function ManagerReportTeaser({ report }: ManagerReportTeaserProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold">Daily Manager Report</p>
            <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
              {report.headline}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {report.priorityActions.length} priority actions · Auto-generated 7:00 AM
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5"
          render={<Link href="/daily-manager-report" />}
        >
          Read full report
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}
