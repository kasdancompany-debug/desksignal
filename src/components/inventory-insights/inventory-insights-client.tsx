"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Calendar,
  Lightbulb,
  Package,
  Percent,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  InventoryInsightItem,
  InventoryInsightsDashboard,
  InventoryRecommendationType,
  PricePosition,
  TrendMetric,
} from "@/lib/inventory-insights/types";

const TrendBadge = dynamic(
  () => import("./mini-trend").then((m) => m.TrendBadge),
  { ssr: false }
);
const MiniTrendSparkline = dynamic(
  () => import("./mini-trend").then((m) => m.MiniTrendSparkline),
  { ssr: false, loading: () => <div className="h-8 w-20" /> }
);

const RECOMMENDATION_STYLES: Record<
  InventoryRecommendationType,
  string
> = {
  reduce_price: "border-red-200 bg-red-50/50 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300",
  feature_in_ads: "border-blue-200 bg-blue-50/50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300",
  move_to_front_line: "border-amber-200 bg-amber-50/50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200",
  create_special_offer: "border-violet-200 bg-violet-50/50 text-violet-800 dark:border-violet-900 dark:bg-violet-950/30 dark:text-violet-300",
  highlight_in_email: "border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300",
};

const PRICE_LABELS: Record<PricePosition, string> = {
  below_market: "Below market",
  at_market: "At market",
  above_market: "Above market",
};

interface InventoryInsightsClientProps {
  data: InventoryInsightsDashboard;
}

export function InventoryInsightsClient({ data }: InventoryInsightsClientProps) {
  return (
    <>
      <PageHeader
        title="Inventory Insights"
        description="Per-vehicle demand signals, pricing position, and merchandising recommendations"
        badge={`${data.totalVehicles} units`}
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Units Tracked"
            value={data.totalVehicles}
            description="active inventory"
            icon={Package}
          />
          <StatCard
            title="Avg Days in Stock"
            value={data.avgDaysInStock}
            description="lot age"
            icon={Calendar}
          />
          <StatCard
            title="Avg Interest Score"
            value={data.avgInterestScore}
            description="out of 100"
            icon={Percent}
            trend={data.avgInterestScore >= 50 ? "Healthy" : "Needs attention"}
            trendUp={data.avgInterestScore >= 50}
          />
          <StatCard
            title="Action Required"
            value={data.actionRequired}
            description="high-priority recs"
            icon={Lightbulb}
          />
        </div>

        <div className="space-y-4">
          {data.vehicles.map((vehicle) => (
            <VehicleInsightCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </>
  );
}

function VehicleInsightCard({ vehicle }: { vehicle: InventoryInsightItem }) {
  const label = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">{label}</CardTitle>
            <Badge variant="outline">{vehicle.trim}</Badge>
            <Badge variant="secondary" className="font-mono text-xs">
              {vehicle.stockNumber}
            </Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {vehicle.vin}
            {vehicle.price != null && ` · $${vehicle.price.toLocaleString()}`}
          </p>
        </div>
        <InterestScoreBadge score={vehicle.interestScore} />
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <MetricCell
            label="Days in stock"
            value={`${vehicle.daysInStock}d`}
            warn={vehicle.daysInStock >= 45}
          />
          <TrendCell
            label="Traffic trend"
            trend={vehicle.trafficTrend}
          />
          <TrendCell
            label="Lead score trend"
            trend={vehicle.leadScoreTrend}
          />
          <MetricCell
            label="Price position"
            value={PRICE_LABELS[vehicle.pricePosition]}
            sub={
              vehicle.priceVsMarketPct !== 0
                ? `${vehicle.priceVsMarketPct > 0 ? "+" : ""}${vehicle.priceVsMarketPct}% vs market`
                : undefined
            }
            warn={vehicle.pricePosition === "above_market"}
          />
          <MetricCell
            label="Interest score"
            value={`${vehicle.interestScore}/100`}
            highlight
          />
        </div>

        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Recommendations
          </p>
          <div className="mt-3 space-y-3">
            {vehicle.recommendations.map((rec) => (
              <div
                key={rec.type}
                className={cn(
                  "rounded-lg border-l-4 p-3",
                  RECOMMENDATION_STYLES[rec.type]
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{rec.label}</p>
                  <Badge
                    variant="outline"
                    className="text-[10px] capitalize"
                  >
                    {rec.priority} priority
                  </Badge>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                  {rec.reasoning}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/vehicles/${vehicle.id}`} />}
          >
            Vehicle detail
          </Button>
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/shopper-intelligence" />}
          >
            Shopper intelligence
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function InterestScoreBadge({ score }: { score: number }) {
  const color =
    score >= 70
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : score >= 45
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : "bg-red-100 text-red-800 border-red-200";

  return (
    <Badge variant="outline" className={cn("font-mono text-sm", color)}>
      Interest {score}
    </Badge>
  );
}

function MetricCell({
  label,
  value,
  sub,
  warn,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  warn?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 font-semibold",
          highlight && "text-lg text-primary",
          warn && "text-red-600"
        )}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function TrendCell({
  label,
  trend,
}: {
  label: string;
  trend: TrendMetric;
}) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <TrendBadge direction={trend.direction} changePct={trend.changePct} />
        <MiniTrendSparkline series={trend.series} direction={trend.direction} />
      </div>
    </div>
  );
}
