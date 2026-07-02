"use client";

import dynamic from "next/dynamic";
import {
  DollarSign,
  Megaphone,
  Percent,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MarketingAttributionDashboard } from "@/lib/marketing-attribution/types";
import type { CampaignMetrics } from "@/lib/marketing-attribution/types";
import { cn } from "@/lib/utils";

const VisitorsByChannelChart = dynamic(
  () =>
    import("./attribution-charts").then((m) => m.VisitorsByChannelChart),
  { ssr: false, loading: () => <ChartPlaceholder /> }
);
const FunnelByChannelChart = dynamic(
  () => import("./attribution-charts").then((m) => m.FunnelByChannelChart),
  { ssr: false, loading: () => <ChartPlaceholder /> }
);
const ChannelTrendChart = dynamic(
  () => import("./attribution-charts").then((m) => m.ChannelTrendChart),
  { ssr: false, loading: () => <ChartPlaceholder /> }
);
const CostPerIntentChart = dynamic(
  () => import("./attribution-charts").then((m) => m.CostPerIntentChart),
  { ssr: false, loading: () => <ChartPlaceholder /> }
);

function ChartPlaceholder() {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
      Loading chart…
    </div>
  );
}

interface MarketingAttributionClientProps {
  data: MarketingAttributionDashboard;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCpi(value: number | null): string {
  if (value == null) return "—";
  return `$${value.toFixed(2)}`;
}

export function MarketingAttributionClient({
  data,
}: MarketingAttributionClientProps) {
  return (
    <>
      <PageHeader
        title="Marketing Attribution"
        description="Channel and campaign performance — visitors through to high-intent actions"
        badge={`Last ${data.periodDays} days`}
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Visitors"
            value={data.totalVisitors.toLocaleString()}
            description={`${data.periodDays}-day window`}
            icon={Users}
            trend="+11.2%"
            trendUp
          />
          <StatCard
            title="Media Spend"
            value={formatCurrency(data.totalSpend)}
            description="paid channels"
            icon={DollarSign}
          />
          <StatCard
            title="Intent Events"
            value={data.totalIntentEvents.toLocaleString()}
            description="finance + forms"
            icon={Megaphone}
          />
          <StatCard
            title="Avg Cost / Intent"
            value={formatCpi(data.avgCostPerIntent)}
            description="paid channels only"
            icon={Percent}
            trend={data.avgCostPerIntent != null && data.avgCostPerIntent < 50 ? "Efficient" : undefined}
            trendUp={data.avgCostPerIntent != null && data.avgCostPerIntent < 50}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Visitors by channel</CardTitle>
            </CardHeader>
            <CardContent>
              <VisitorsByChannelChart channels={data.channels} />
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Cost per intent — paid channels</CardTitle>
              <p className="text-xs text-muted-foreground">
                Spend ÷ (finance clicks + form starts + form submits)
              </p>
            </CardHeader>
            <CardContent>
              <CostPerIntentChart channels={data.channels} />
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Channel trend — daily visitors</CardTitle>
          </CardHeader>
          <CardContent>
            <ChannelTrendChart data={data.trend} />
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Funnel metrics by channel</CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelByChannelChart data={data.funnelByChannel} />
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Channel performance summary</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Visitors</TableHead>
                  <TableHead className="text-right">VIN Views</TableHead>
                  <TableHead className="text-right">Finance</TableHead>
                  <TableHead className="text-right">Form Starts</TableHead>
                  <TableHead className="text-right">Form Submits</TableHead>
                  <TableHead className="text-right">Avg Score</TableHead>
                  <TableHead className="text-right">Spend</TableHead>
                  <TableHead className="text-right">Cost / Intent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.channels.map((channel) => (
                  <TableRow key={channel.channel}>
                    <TableCell className="font-medium">{channel.label}</TableCell>
                    <TableCell className="text-right">{channel.visitors.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{channel.vinViews.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{channel.financeClicks}</TableCell>
                    <TableCell className="text-right">{channel.formStarts}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-600">
                      {channel.formSubmits}
                    </TableCell>
                    <TableCell className="text-right">{channel.avgLeadScore}</TableCell>
                    <TableCell className="text-right">
                      {channel.spend > 0 ? formatCurrency(channel.spend) : "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCpi(channel.costPerIntent)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <CampaignList
            title="Best performing campaigns"
            subtitle="Highest composite performance score"
            campaigns={data.bestCampaigns}
            variant="best"
          />
          <CampaignList
            title="Worst performing campaigns"
            subtitle="Lowest composite performance score — review spend"
            campaigns={data.worstCampaigns}
            variant="worst"
          />
        </div>
      </div>
    </>
  );
}

function CampaignList({
  title,
  subtitle,
  campaigns,
  variant,
}: {
  title: string;
  subtitle: string;
  campaigns: CampaignMetrics[];
  variant: "best" | "worst";
}) {
  const Icon = variant === "best" ? TrendingUp : TrendingDown;
  const borderClass =
    variant === "best"
      ? "border-emerald-200/60"
      : "border-red-200/60";

  return (
    <Card className={cn("shadow-sm", borderClass)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon
            className={
              variant === "best"
                ? "h-4 w-4 text-emerald-600"
                : "h-4 w-4 text-red-500"
            }
          />
          {title}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="rounded-lg border p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{campaign.name}</p>
                <p className="text-xs text-muted-foreground">
                  {campaign.channelLabel}
                </p>
              </div>
              <Badge
                variant="outline"
                className={
                  variant === "best"
                    ? "border-emerald-200 text-emerald-700"
                    : "border-red-200 text-red-600"
                }
              >
                {campaign.performanceScore}
              </Badge>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">Visitors</p>
                <p className="font-semibold">{campaign.visitors}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Submits</p>
                <p className="font-semibold">{campaign.formSubmits}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cost/intent</p>
                <p className="font-semibold">{formatCpi(campaign.costPerIntent)}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
