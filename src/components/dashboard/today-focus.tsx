import Link from "next/link";
import {
  ArrowRight,
  Contact,
  Flame,
  Phone,
  Target,
  TrendingDown,
  Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MorningBriefing } from "@/lib/morning-briefing/types";
import type { DailyManagerReport } from "@/lib/daily-manager-report/types";

interface TodayFocusProps {
  briefing: MorningBriefing;
  managerReport: DailyManagerReport;
  lostCount: number;
  lostRevenue: number;
  buyNowCount: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function TodayFocus({
  briefing,
  managerReport,
  lostCount,
  lostRevenue,
  buyNowCount,
}: TodayFocusProps) {
  const actions = managerReport.priorityActions.slice(0, 3);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card shadow-sm">
        <CardContent className="p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Today&apos;s focus
          </p>
          <h2 className="mt-2 text-xl font-semibold leading-snug sm:text-2xl">
            {briefing.stats.hotShoppers} hot shoppers to call ·{" "}
            {lostCount > 0 && (
              <>
                {lostCount} recoverable lead{lostCount === 1 ? "" : "s"} ·{" "}
              </>
            )}
            feature the {briefing.topVehicle.label}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Three to five extra deals a month come from fast follow-up on hot
            digital shoppers — not more dashboards. Start here.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button className="gap-2" nativeButton={false} render={<Link href="/leads" />}>
              <Contact className="h-4 w-4" />
              View all leads
            </Button>
            <Button className="gap-2" nativeButton={false} render={<Link href="/opportunity-feed" />}>
              <Phone className="h-4 w-4" />
              Call hot shoppers
            </Button>
            {lostCount > 0 && (
              <Button
                variant="outline"
                className="gap-2"
                render={<Link href="/lost-opportunity" />}
              >
                <TrendingDown className="h-4 w-4" />
                Recover lost leads
              </Button>
            )}
            <Button
              variant="outline"
              className="gap-2"
              render={<Link href="/bdc-assistant" />}
            >
              <Zap className="h-4 w-4" />
              Get follow-up copy
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Flame className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-semibold uppercase">Call today</span>
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {briefing.stats.hotShoppers}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Hot shoppers</p>
            <Link
              href="/opportunity-feed"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View list <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-xs font-semibold uppercase">Recover</span>
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums">{lostCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {lostCount > 0
                ? `~${formatCurrency(lostRevenue)} gross at risk`
                : "No lost leads flagged"}
            </p>
            <Link
              href="/lost-opportunity"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View list <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4 text-emerald-500" />
              <span className="text-xs font-semibold uppercase">Push inventory</span>
            </div>
            <p className="mt-2 text-lg font-bold leading-tight">
              {briefing.topVehicle.label}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {briefing.recommendation.text}
            </p>
            <Link
              href="/ai-consultant"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Marketing tips <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {buyNowCount > 0 && (
        <Card className="border-violet-200/60 bg-violet-50/30 dark:border-violet-900/40 dark:bg-violet-950/15">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Badge className="bg-violet-600 hover:bg-violet-600">
                {buyNowCount} buy-now
              </Badge>
              <p className="text-sm">
                Respond within 5 minutes — these shoppers are ready to buy.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              render={<Link href="/opportunity-feed" />}
            >
              Act now
            </Button>
          </CardContent>
        </Card>
      )}

      {actions.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Do these 3 things today
          </h2>
          <ol className="space-y-2">
            {actions.map((action, i) => (
              <li
                key={action}
                className="flex gap-3 rounded-lg border border-border/60 bg-card px-4 py-3 text-sm leading-relaxed"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                {action}
              </li>
            ))}
          </ol>
          <Link
            href="/daily-manager-report"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary hover:underline"
          >
            Full manager report <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
      )}
    </div>
  );
}
