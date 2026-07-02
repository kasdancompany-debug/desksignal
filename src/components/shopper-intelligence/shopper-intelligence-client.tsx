"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  BarChart3,
  Car,
  Eye,
  FileCheck,
  Flame,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MomentumLists } from "./momentum-lists";
import { InventoryRankTable } from "./inventory-rank-table";
import type {
  ShopperIntelligenceDashboard,
  TrendPeriod,
} from "@/lib/shopper-intelligence/types";

const HotScoreBarChart = dynamic(
  () => import("./hot-score-bar-chart").then((m) => m.HotScoreBarChart),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
        Loading chart…
      </div>
    ),
  }
);

const FleetTrendChart = dynamic(
  () => import("./fleet-trend-chart").then((m) => m.FleetTrendChart),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
        Loading chart…
      </div>
    ),
  }
);

interface ShopperIntelligenceClientProps {
  dataByPeriod: Record<TrendPeriod, ShopperIntelligenceDashboard>;
}

const PERIOD_LABELS: Record<TrendPeriod, string> = {
  7: "7 days",
  30: "30 days",
  90: "90 days",
};

export function ShopperIntelligenceClient({
  dataByPeriod,
}: ShopperIntelligenceClientProps) {
  const [period, setPeriod] = useState<TrendPeriod>(30);
  const data = dataByPeriod[period];
  const periodLabel = PERIOD_LABELS[period];

  return (
    <>
      <PageHeader
        title="Shopper Intelligence"
        description="Rank inventory by buying intent and spot demand trends across your lot"
        badge="Inventory CRM"
        actions={
          <Tabs
            value={String(period)}
            onValueChange={(v) => setPeriod(Number(v) as TrendPeriod)}
          >
            <TabsList>
              <TabsTrigger value="7">7 days</TabsTrigger>
              <TabsTrigger value="30">30 days</TabsTrigger>
              <TabsTrigger value="90">90 days</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Hot Inventory Avg"
            value={data.summary.avgHotScore}
            description={`across ${data.summary.totalVehicles} units · ${periodLabel}`}
            icon={Flame}
            trend={
              data.summary.avgHotScore >= 55
                ? "Strong demand"
                : "Needs attention"
            }
            trendUp={data.summary.avgHotScore >= 55}
          />
          <StatCard
            title="Total VDP Views"
            value={data.summary.totalVdpViews.toLocaleString()}
            description={periodLabel}
            icon={Eye}
            trend="+9.2%"
            trendUp
          />
          <StatCard
            title="Form Submissions"
            value={data.summary.totalFormSubmissions}
            description="high-intent shoppers"
            icon={FileCheck}
            trend="+14%"
            trendUp
          />
          <StatCard
            title="Hot Units"
            value={data.summary.hotVehicles}
            description="score 60+"
            icon={Car}
            trend={`of ${data.summary.totalVehicles} tracked`}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4" />
                Hot Inventory Score by Vehicle
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Weighted score from VDP views, intent clicks, forms, and lead
                scores — {periodLabel}
              </p>
            </CardHeader>
            <CardContent>
              <HotScoreBarChart vehicles={data.vehicles} />
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" />
                Fleet Demand Trend
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                VDP views and average hot score over {periodLabel}
              </p>
            </CardHeader>
            <CardContent>
              <FleetTrendChart data={data.fleetTrend} periodLabel={periodLabel} />
            </CardContent>
          </Card>
        </div>

        <MomentumLists
          mostWanted={data.mostWanted}
          mostIgnored={data.mostIgnored}
          gainingMomentum={data.gainingMomentum}
          losingMomentum={data.losingMomentum}
        />

        <div>
          <div className="mb-4">
            <h2 className="text-base font-semibold">Full Inventory Ranking</h2>
            <p className="text-sm text-muted-foreground">
              All vehicles sorted by Hot Inventory score — {periodLabel}
            </p>
          </div>
          <InventoryRankTable vehicles={data.vehicles} />
        </div>
      </div>
    </>
  );
}
