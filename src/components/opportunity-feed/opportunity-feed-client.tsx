"use client";

import { useMemo, useState } from "react";
import {
  Phone,
  CreditCard,
  Car,
  KeyRound,
  Clock,
  Eye,
  MapPin,
  Monitor,
  User,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/format";
import {
  SALES_ACTION_LABELS,
  type OpportunityFeedData,
  type OpportunityFeedItem,
  type SalesAction,
} from "@/lib/opportunity-feed/types";

const TEMPERATURE_STYLES = {
  hot: {
    border: "border-l-emerald-500",
    bg: "bg-emerald-50/40 dark:bg-emerald-950/20",
    dot: "bg-emerald-500",
    label: "Hot",
    labelClass: "text-emerald-700 dark:text-emerald-400",
  },
  warm: {
    border: "border-l-amber-500",
    bg: "bg-amber-50/40 dark:bg-amber-950/20",
    dot: "bg-amber-500",
    label: "Warm",
    labelClass: "text-amber-700 dark:text-amber-400",
  },
  cooling_off: {
    border: "border-l-red-500",
    bg: "bg-red-50/30 dark:bg-red-950/15",
    dot: "bg-red-500",
    label: "Cooling off",
    labelClass: "text-red-600 dark:text-red-400",
  },
} as const;

const ACTION_ICONS: Record<SalesAction, React.ElementType> = {
  call_customer: Phone,
  send_payment_options: CreditCard,
  send_trade_appraisal: KeyRound,
  invite_test_drive: Car,
};

interface OpportunityFeedClientProps {
  data: OpportunityFeedData;
}

export function OpportunityFeedClient({ data }: OpportunityFeedClientProps) {
  const [salespersonId, setSalespersonId] = useState<string>("all");

  const filtered = useMemo(() => {
    if (salespersonId === "all") return data.items;
    return data.items.filter((item) => item.salespersonId === salespersonId);
  }, [data.items, salespersonId]);

  const counts = useMemo(() => {
    const base = salespersonId === "all" ? data.items : filtered;
    return {
      hot: base.filter((i) => i.temperature === "hot").length,
      warm: base.filter((i) => i.temperature === "warm").length,
      cooling: base.filter((i) => i.temperature === "cooling_off").length,
    };
  }, [data.items, filtered, salespersonId]);

  return (
    <>
      <PageHeader
        title="Opportunity Feed"
        description="Visitors ranked by buying intent — act on the hottest opportunities first"
        badge={`${filtered.length} opportunities`}
        actions={
          <Select
            value={salespersonId}
            onValueChange={(value) => setSalespersonId(value ?? "all")}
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
        <div className="flex flex-wrap gap-3">
          <TemperaturePill color="emerald" label="Hot" count={counts.hot} />
          <TemperaturePill color="amber" label="Warm" count={counts.warm} />
          <TemperaturePill color="red" label="Cooling off" count={counts.cooling} />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
              No opportunities for this salesperson.
            </div>
          ) : (
            filtered.map((item) => (
              <OpportunityCard key={item.visitorId} item={item} />
            ))
          )}
        </div>
      </div>
    </>
  );
}

function TemperaturePill({
  color,
  label,
  count,
}: {
  color: "emerald" | "amber" | "red";
  label: string;
  count: number;
}) {
  const dotClass = {
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
  }[color];

  return (
    <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm shadow-sm">
      <span className={cn("h-2 w-2 rounded-full", dotClass)} />
      <span className="font-medium">{label}</span>
      <span className="text-muted-foreground">{count}</span>
    </div>
  );
}

function OpportunityCard({ item }: { item: OpportunityFeedItem }) {
  const style = TEMPERATURE_STYLES[item.temperature];

  return (
    <article
      className={cn(
        "rounded-lg border border-l-4 border-border/60 shadow-sm transition-shadow hover:shadow-md",
        style.border,
        style.bg
      )}
    >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              #{item.rank}
            </span>
            <span className="font-mono text-sm font-medium">{item.visitorId}</span>
            <div className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", style.dot)} />
              <span className={cn("text-xs font-semibold uppercase tracking-wide", style.labelClass)}>
                {style.label}
              </span>
            </div>
            <LeadScoreBadge score={item.leadScore} numericScore={item.score} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Vehicles viewed
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {item.vehiclesViewed.map((vehicle) => (
                <Badge key={vehicle} variant="secondary" className="text-xs font-normal">
                  {vehicle}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Visits" value={String(item.visitCount)} />
            <Metric
              label="Last visit"
              value={formatRelativeTime(item.lastVisitAt)}
            />
            <Metric
              label="Session duration"
              value={`${item.sessionDurationMinutes} min`}
              icon={Clock}
            />
            <Metric
              label="Pages viewed"
              value={String(item.pagesViewed)}
              icon={Eye}
            />
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            {item.device && (
              <span className="flex items-center gap-1">
                <Monitor className="h-3 w-3" />
                {item.device}
              </span>
            )}
            {item.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {item.location}
              </span>
            )}
            {item.source && <span>{item.source}</span>}
          </div>
        </div>

        <div className="shrink-0 space-y-3 sm:w-56">
          <div className="flex items-center gap-2 rounded-lg border bg-background/80 px-3 py-2">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/10 text-[10px] text-primary">
                {item.salespersonName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                <User className="h-3 w-3" />
                Assigned to
              </p>
              <p className="truncate text-sm font-medium">{item.salespersonName}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Recommended actions
            </p>
            {item.recommendedActions.map((action) => {
              const Icon = ACTION_ICONS[action];
              return (
                <div
                  key={action}
                  className="flex items-center gap-2 rounded-md border bg-background px-2.5 py-2 text-sm font-medium"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                  {SALES_ACTION_LABELS[action]}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="rounded-md border bg-background/60 px-2.5 py-2">
      <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  );
}
