import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Car,
  Eye,
  Flame,
  RefreshCw,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getVehicleDetail } from "@/lib/placeholder-data";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { getRecommendedAction } from "@/lib/vehicles/recommended-action";
import { generateLeadInsight, generateVinInsight } from "@/lib/insights/generate";
import { LeadInsightCard } from "@/components/lead-insight-card";

interface VehicleDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: VehicleDetailPageProps) {
  const { id } = await params;
  const vehicle = getVehicleDetail(id);
  if (!vehicle) return { title: "Vehicle Not Found" };

  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
  };
}

export default async function VehicleDetailPage({ params }: VehicleDetailPageProps) {
  const { id } = await params;
  const vehicle = getVehicleDetail(id);

  if (!vehicle) notFound();

  const topLead = vehicle.visitorLeads[0];
  const action = getRecommendedAction({
    hotVisitors: vehicle.hotVisitors,
    formStarts: vehicle.formStarts,
    clickToCalls: vehicle.clickToCalls,
    repeatVisitors: vehicle.repeatVisitors,
    activeShoppers: vehicle.activeShoppers,
    topLeadScore: topLead?.score ?? 0,
    topLeadTier: topLead?.leadScore ?? "cold",
  });

  const vinInsight = await generateVinInsight(vehicle.vin);
  const topVisitorInsight = topLead
    ? await generateLeadInsight(topLead.visitorId)
    : null;

  const priorityStyles = {
    high: "border-l-red-500 bg-red-50/50 dark:bg-red-950/20",
    medium: "border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20",
    low: "border-l-slate-400 bg-muted/30",
  };

  return (
    <>
      <PageHeader
        title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        description={`${vehicle.trim} · Stock ${vehicle.stockNumber}`}
        badge={vehicle.vin}
        actions={
          <Button variant="outline" size="sm" render={<Link href="/vehicles" />}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            All Vehicles
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="font-mono text-xs">{vehicle.vin}</span>
          {vehicle.price && (
            <Badge variant="secondary">
              ${vehicle.price.toLocaleString()}
            </Badge>
          )}
          <span>Last viewed {formatRelativeTime(vehicle.lastViewedAt)}</span>
          {vehicle.lastUrl && (
            <a
              href={vehicle.lastUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate text-primary hover:underline"
            >
              View live page
            </a>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Views"
            value={vehicle.views}
            description="all time"
            icon={Eye}
          />
          <StatCard
            title="Repeat Visitors"
            value={vehicle.repeatVisitors}
            description="viewed 2+ times"
            icon={RefreshCw}
          />
          <StatCard
            title="Active Shoppers"
            value={vehicle.activeShoppers}
            description="browsing now"
            icon={Zap}
          />
          <StatCard
            title="Unique Visitors"
            value={vehicle.uniqueVisitors}
            description="distinct browsers"
            icon={Users}
          />
        </div>

        {(vinInsight || topVisitorInsight) && (
          <section className="space-y-3">
            <h2 className="text-base font-semibold">AI Shopper Insights</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {vinInsight && <LeadInsightCard insight={vinInsight} />}
              {topVisitorInsight &&
                topVisitorInsight.visitorId !== vinInsight?.visitorId && (
                  <LeadInsightCard insight={topVisitorInsight} />
                )}
            </div>
          </section>
        )}

        <Card
          className={`border-l-4 border-border/60 shadow-sm ${priorityStyles[action.priority]}`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Flame className="h-4 w-4" />
              Recommended Action
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{action.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {action.description}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Lead Score by Visitor
              </CardTitle>
            </CardHeader>
            <CardContent>
              {vehicle.visitorLeads.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitor</TableHead>
                      <TableHead className="text-center">Views</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehicle.visitorLeads.map((lead) => (
                      <TableRow key={lead.visitorId}>
                        <TableCell>
                          <p className="font-mono text-xs">{lead.visitorId}</p>
                          <p className="text-xs text-muted-foreground">
                            {lead.device} · {formatRelativeTime(lead.lastSeenAt)}
                          </p>
                        </TableCell>
                        <TableCell className="text-center">{lead.views}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <LeadScoreBadge score={lead.leadScore} />
                            <span className="text-sm font-medium">{lead.score}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px] text-xs text-muted-foreground">
                          {lead.recommendedAction}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No visitor lead data yet for this vehicle.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Car className="h-4 w-4" />
                Engagement Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Form Starts</p>
                  <p className="text-2xl font-bold">{vehicle.formStarts}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Click-to-Call</p>
                  <p className="text-2xl font-bold">{vehicle.clickToCalls}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Hot Visitors</p>
                  <p className="text-2xl font-bold text-red-600">
                    {vehicle.hotVisitors}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Avg Time on Page</p>
                  <p className="text-2xl font-bold">{vehicle.avgTimeOnPage}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Last 10 Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {vehicle.sessions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Visitor</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Last Active</TableHead>
                    <TableHead className="text-center">Pages</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Return</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicle.sessions.slice(0, 10).map((session) => (
                    <TableRow key={session.id}>
                      <TableCell className="font-mono text-xs">
                        {session.visitorId}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(session.startedAt)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(session.lastActiveAt)}
                      </TableCell>
                      <TableCell className="text-center">
                        {session.pageViews}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {session.device}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{session.source}</TableCell>
                      <TableCell>
                        {session.isReturnVisitor ? (
                          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300">
                            Yes
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">No</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="p-6 text-sm text-muted-foreground">
                Session history will appear once VIN activity is tracked.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
