import Link from "next/link";
import { ArrowRight, Flame, Snowflake, Sun, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MorningBriefing } from "@/lib/morning-briefing/types";
import { formatBriefingSms } from "@/lib/morning-briefing/format";
import { CopyBriefingButton } from "./copy-briefing-button";

interface MorningBriefingCardProps {
  briefing: MorningBriefing;
  compact?: boolean;
}

function formatYesterdayLabel(reportDate: string): string {
  const date = new Date(reportDate + "T12:00:00");
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export function MorningBriefingCard({ briefing, compact = false }: MorningBriefingCardProps) {
  const sms = formatBriefingSms(briefing);
  const yesterdayLabel = formatYesterdayLabel(briefing.reportDate);

  if (compact) {
    return (
      <Card className="overflow-hidden border-border/60 bg-gradient-to-br from-amber-50/50 via-card to-orange-50/30 shadow-sm dark:from-amber-950/20 dark:via-card dark:to-orange-950/10">
        <CardContent className="p-0">
          <div className="flex items-center justify-between gap-3 border-b border-amber-200/40 bg-amber-50/60 px-4 py-2.5 dark:border-amber-900/40 dark:bg-amber-950/30">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-bold tracking-widest text-amber-800 dark:text-amber-300">
                MORNING BRIEFING
              </span>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              {yesterdayLabel}
            </Badge>
          </div>

          <div className="space-y-4 p-4">
            <p className="text-sm font-medium">
              Good Morning {briefing.recipientName} — here&apos;s yesterday&apos;s snapshot.
            </p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[
                { label: "Visitors", value: briefing.stats.visitors },
                { label: "VDP Views", value: briefing.stats.vehicleDetailViews },
                { label: "Hot Shoppers", value: briefing.stats.hotShoppers },
                { label: "Finance Leads", value: briefing.stats.financeLeads },
                { label: "Form Starts", value: briefing.stats.formStarts },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-border/50 bg-background/60 px-3 py-2 text-center"
                >
                  <p className="text-lg font-bold tabular-nums">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200/50 bg-emerald-50/40 px-3 py-2 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                <Flame className="h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground">Top Vehicle</p>
                  <p className="text-sm font-medium">{briefing.topVehicle.label}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-blue-200/50 bg-blue-50/40 px-3 py-2 dark:border-blue-900/40 dark:bg-blue-950/20">
                <Snowflake className="h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground">Cooling</p>
                  <p className="text-sm font-medium">{briefing.coolingVehicle.label}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5">
              <div className="flex items-start gap-2">
                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground">Recommendation</p>
                  <p className="text-sm font-medium">{briefing.recommendation.text}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CopyBriefingButton text={sms} label="Copy SMS" />
              <Button variant="ghost" size="sm" className="gap-1.5" render={<Link href="/morning-briefing" />}>
                Full briefing
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-border/60 shadow-sm">
      <CardContent className="p-0">
        <pre className="whitespace-pre-wrap p-5 font-sans text-sm leading-relaxed">{sms}</pre>
      </CardContent>
    </Card>
  );
}
