"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CalendarCheck,
  Car,
  Clock,
  Medal,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  CoachingRecommendation,
  SalespersonIntelligenceDashboard,
  SalespersonSpotlight,
} from "@/lib/salesperson-intelligence/types";
import { cn } from "@/lib/utils";

interface SalespersonIntelligenceClientProps {
  data: SalespersonIntelligenceDashboard;
}

const RANK_MEDALS: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

function SpotlightCard({
  title,
  icon: Icon,
  spotlight,
  accent,
}: {
  title: string;
  icon: React.ElementType;
  spotlight: SalespersonSpotlight;
  accent: string;
}) {
  return (
    <Card className={cn("overflow-hidden border-border/60 shadow-sm", accent)}>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Icon className="h-4 w-4" />
          {title}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
              {spotlight.initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold">{spotlight.name}</p>
            <p className="text-2xl font-bold tabular-nums text-primary">
              {spotlight.metricValue}
            </p>
            <p className="text-[10px] uppercase text-muted-foreground">
              {spotlight.metricLabel}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{spotlight.detail}</p>
      </CardContent>
    </Card>
  );
}

function CoachingCard({ item }: { item: CoachingRecommendation }) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">{item.title}</p>
          <div className="flex gap-1.5">
            <Badge
              variant={item.priority === "high" ? "destructive" : "secondary"}
              className="text-[10px] uppercase"
            >
              {item.priority}
            </Badge>
            <Badge variant="outline">{item.salespersonName}</Badge>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.reasoning}
        </p>
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-primary">
            Coaching action
          </p>
          <p className="mt-1 text-sm leading-relaxed">{item.action}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SalespersonIntelligenceClient({
  data,
}: SalespersonIntelligenceClientProps) {
  const [filterId, setFilterId] = useState("all");

  const filteredCoaching = useMemo(() => {
    if (filterId === "all") return data.coaching;
    return data.coaching.filter((c) => c.salespersonId === filterId);
  }, [data.coaching, filterId]);

  return (
    <>
      <PageHeader
        title="Salesperson Intelligence"
        description="Track lead handling, appointments, and closes — with rankings and coaching"
        badge={`Last ${data.periodDays} days`}
        actions={
          <Select
            value={filterId}
            onValueChange={(value) => setFilterId(value ?? "all")}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All salespeople" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All salespeople</SelectItem>
              {data.salespeople.map((sp) => (
                <SelectItem key={sp.id} value={sp.id}>
                  {sp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Leads Assigned"
            value={data.teamTotals.leadsAssigned}
            description="team total"
            icon={Users}
          />
          <StatCard
            title="Avg Response"
            value={`${data.teamTotals.avgResponseTimeMinutes} min`}
            description="first contact"
            icon={Clock}
          />
          <StatCard
            title="Appointments"
            value={`${data.teamTotals.appointmentsShown}/${data.teamTotals.appointmentsSet}`}
            description="shown / set"
            icon={CalendarCheck}
          />
          <StatCard
            title="Vehicles Sold"
            value={data.teamTotals.vehiclesSold}
            description={`${data.teamTotals.teamClosingRate}% team close rate`}
            icon={Car}
            trendUp
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SpotlightCard
            title="Top Performer"
            icon={Award}
            spotlight={data.spotlights.topPerformer}
            accent="border-amber-200/60 bg-gradient-to-br from-amber-50/50 to-card dark:from-amber-950/20"
          />
          <SpotlightCard
            title="Fastest Responder"
            icon={Zap}
            spotlight={data.spotlights.fastestResponder}
            accent="border-emerald-200/60 bg-gradient-to-br from-emerald-50/50 to-card dark:from-emerald-950/20"
          />
          <SpotlightCard
            title="Highest Closing Rate"
            icon={TrendingUp}
            spotlight={data.spotlights.highestClosingRate}
            accent="border-blue-200/60 bg-gradient-to-br from-blue-50/50 to-card dark:from-blue-950/20"
          />
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Medal className="h-4 w-4" />
              Team Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Salesperson</TableHead>
                  <TableHead className="text-right">Leads</TableHead>
                  <TableHead className="text-right">Response</TableHead>
                  <TableHead className="text-right">Appts Set</TableHead>
                  <TableHead className="text-right">Shown</TableHead>
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Show %</TableHead>
                  <TableHead className="text-right">Close %</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.salespeople.map((sp) => (
                  <TableRow key={sp.id}>
                    <TableCell className="font-medium">
                      {RANK_MEDALS[sp.rank] ?? sp.rank}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                            {sp.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{sp.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {sp.leadsAssigned}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span
                        className={cn(
                          sp.avgResponseTimeMinutes <= 5 && "text-emerald-600 font-medium",
                          sp.avgResponseTimeMinutes > 15 && "text-red-600 font-medium"
                        )}
                      >
                        {sp.avgResponseTimeMinutes}m
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {sp.appointmentsSet}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {sp.appointmentsShown}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">
                      {sp.vehiclesSold}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {sp.showRate}%
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span
                        className={cn(
                          sp.closingRate >= 25 && "text-emerald-600 font-medium",
                          sp.closingRate < 15 && "text-red-600 font-medium"
                        )}
                      >
                        {sp.closingRate}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-bold">
                      {sp.performanceScore}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            <h2 className="text-base font-semibold">
              Coaching Recommendations
              {filterId !== "all" && (
                <span className="ml-2 font-normal text-muted-foreground">
                  ({filteredCoaching.length})
                </span>
              )}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Personalized actions based on each rep&apos;s response time,
            appointment show rate, and closing performance vs. team benchmarks.
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredCoaching.length > 0 ? (
              filteredCoaching.map((item, i) => (
                <CoachingCard key={`${item.salespersonId}-${i}`} item={item} />
              ))
            ) : (
              <Card className="border-dashed lg:col-span-2">
                <CardContent className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  No coaching items for this filter — performance is on track.
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
