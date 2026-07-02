"use client";

import Link from "next/link";
import {
  AlertTriangle,
  DollarSign,
  Percent,
  TrendingDown,
  Bot,
  Phone,
  Clock,
  MapPin,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import type { LostOpportunityDashboard } from "@/lib/lost-opportunity/types";
import type { LeadScore } from "@/types";

interface LostOpportunityClientProps {
  data: LostOpportunityDashboard;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function LostOpportunityClient({ data }: LostOpportunityClientProps) {
  return (
    <>
      <PageHeader
        title="Lost Opportunity"
        description="Shoppers who showed strong buy signals but never submitted — recover revenue before they leave"
        badge={`${data.summary.totalOpportunities} at risk`}
        actions={
          <Button variant="outline" size="sm" render={<Link href="/bdc-assistant" />}>
            <Bot className="mr-2 h-4 w-4" />
            BDC Assistant
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Lost Opportunities"
            value={data.summary.totalOpportunities}
            description="abandoned high-intent forms"
            icon={AlertTriangle}
          />
          <StatCard
            title="Est. Lost Revenue"
            value={formatCurrency(data.summary.totalLostRevenue)}
            description="gross × deal probability"
            icon={TrendingDown}
            trend="Recoverable"
          />
          <StatCard
            title="Gross Profit at Risk"
            value={formatCurrency(data.summary.totalGrossAtRisk)}
            description="if all deals closed"
            icon={DollarSign}
          />
          <StatCard
            title="Avg Deal Probability"
            value={`${data.summary.avgDealProbability}%`}
            description="based on intent signals"
            icon={Percent}
            trendUp
          />
        </div>

        <Card className="border-red-200/50 bg-red-50/20 shadow-sm dark:border-red-900/40 dark:bg-red-950/10">
          <CardContent className="flex items-start gap-3 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="text-sm">
              <p className="font-medium text-red-800 dark:text-red-300">
                Detection criteria
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Visitors who viewed a vehicle multiple times, clicked finance, and
                started a form — but never submitted.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {data.opportunities.length === 0 ? (
            <Card className="border-dashed p-12 text-center text-sm text-muted-foreground">
              No lost opportunities detected in the current window.
            </Card>
          ) : (
            data.opportunities.map((opp) => (
              <Card
                key={opp.id}
                className="overflow-hidden border-border/60 border-l-4 border-l-red-500 shadow-sm"
              >
                <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">{opp.vehicleLabel}</CardTitle>
                      {opp.stockNumber && (
                        <Badge variant="outline" className="font-mono text-xs">
                          {opp.stockNumber}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {opp.visitorId}
                      {opp.vin && ` · ${opp.vin}`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <LeadScoreBadge
                      score={opp.leadTier as LeadScore}
                      numericScore={opp.intentScore}
                    />
                    <Badge variant="destructive" className="text-xs">
                      Form abandoned
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <MetricTile
                      label="Intent score"
                      value={`${opp.intentScore}/100`}
                      highlight
                    />
                    <MetricTile
                      label="Est. deal probability"
                      value={formatPercent(opp.dealProbability)}
                    />
                    <MetricTile
                      label="Est. gross profit"
                      value={formatCurrency(opp.estimatedGrossProfit)}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-red-200/60 bg-red-50/30 px-4 py-3 dark:border-red-900/40 dark:bg-red-950/20">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-400">
                        Lost revenue estimate
                      </p>
                      <p className="text-2xl font-bold text-red-700 dark:text-red-400">
                        {formatCurrency(opp.lostRevenueEstimate)}
                      </p>
                    </div>
                    <p className="max-w-xs text-right text-xs text-muted-foreground">
                      {formatCurrency(opp.estimatedGrossProfit)} gross ×{" "}
                      {formatPercent(opp.dealProbability)} probability
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {opp.abandonmentSignals.map((signal) => (
                      <Badge
                        key={signal}
                        variant="outline"
                        className="border-amber-200 bg-amber-50/50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
                      >
                        {signal}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Last visit {formatRelativeTime(opp.lastSeenAt)}
                    </span>
                    <span>{opp.visitCount} visits</span>
                    {opp.source && <span>{opp.source}</span>}
                    {opp.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {opp.location}
                      </span>
                    )}
                  </div>

                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      Follow-up recommendations
                    </p>
                    <ul className="mt-2 space-y-2">
                      {opp.followUpRecommendations.map((rec, i) => (
                        <li
                          key={i}
                          className="flex gap-2 text-sm leading-relaxed"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {opp.vehicleId && (
                      <Button
                        variant="outline"
                        size="sm"
                        render={<Link href={`/vehicles/${opp.vehicleId}`} />}
                      >
                        View vehicle
                      </Button>
                    )}
                    <Button
                      size="sm"
                      render={<Link href="/bdc-assistant" />}
                    >
                      <Bot className="mr-2 h-4 w-4" />
                      Generate recovery copy
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </>
  );
}

function MetricTile({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={
          highlight
            ? "mt-0.5 text-lg font-bold text-primary"
            : "mt-0.5 text-lg font-semibold"
        }
      >
        {value}
      </p>
    </div>
  );
}
