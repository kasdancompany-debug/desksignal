"use client";

import Link from "next/link";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VehicleIntelligence } from "@/lib/shopper-intelligence/types";

interface MomentumListsProps {
  mostWanted: VehicleIntelligence[];
  mostIgnored: VehicleIntelligence[];
  gainingMomentum: VehicleIntelligence[];
  losingMomentum: VehicleIntelligence[];
}

function MomentumIcon({ pct }: { pct: number }) {
  if (pct > 5) return <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />;
  if (pct < -5) return <TrendingDown className="h-3.5 w-3.5 text-red-500" />;
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}

function VehicleRow({ vehicle }: { vehicle: VehicleIntelligence }) {
  return (
    <Link
      href={`/vehicles/${vehicle.id}`}
      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
        #{vehicle.rank}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {vehicle.trim} · {vehicle.stockNumber}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge
          variant="outline"
          className={cn(
            "font-mono text-xs",
            vehicle.hotInventoryScore >= 60 && "border-emerald-200 text-emerald-700"
          )}
        >
          {vehicle.hotInventoryScore}
        </Badge>
        <span
          className={cn(
            "flex items-center gap-0.5 text-xs font-medium",
            vehicle.momentumPct > 0
              ? "text-emerald-600"
              : vehicle.momentumPct < 0
                ? "text-red-500"
                : "text-muted-foreground"
          )}
        >
          <MomentumIcon pct={vehicle.momentumPct} />
          {vehicle.momentumPct > 0 ? "+" : ""}
          {vehicle.momentumPct}%
        </span>
      </div>
      <div className="hidden w-14 shrink-0 sm:block">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              vehicle.momentumPct > 0 ? "bg-emerald-500" : "bg-red-400"
            )}
            style={{
              width: `${Math.min(100, Math.abs(vehicle.momentumPct) * 2)}%`,
            }}
          />
        </div>
      </div>
    </Link>
  );
}

function ListCard({
  title,
  subtitle,
  vehicles,
  accent,
}: {
  title: string;
  subtitle: string;
  vehicles: VehicleIntelligence[];
  accent?: "green" | "red" | "amber" | "muted";
}) {
  const borderClass = {
    green: "border-emerald-200/60",
    red: "border-red-200/60",
    amber: "border-amber-200/60",
    muted: "border-border/60",
  }[accent ?? "muted"];

  return (
    <Card className={cn("shadow-sm", borderClass)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {vehicles.map((v) => (
          <VehicleRow key={v.id} vehicle={v} />
        ))}
      </CardContent>
    </Card>
  );
}

export function MomentumLists({
  mostWanted,
  mostIgnored,
  gainingMomentum,
  losingMomentum,
}: MomentumListsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ListCard
        title="Most Wanted Vehicles"
        subtitle="Highest Hot Inventory scores — strong buyer demand"
        vehicles={mostWanted}
        accent="green"
      />
      <ListCard
        title="Most Ignored Vehicles"
        subtitle="Lowest engagement — consider pricing or merchandising"
        vehicles={mostIgnored}
        accent="muted"
      />
      <ListCard
        title="Vehicles Gaining Momentum"
        subtitle="Fastest rising shopper interest vs prior period"
        vehicles={gainingMomentum}
        accent="green"
      />
      <ListCard
        title="Vehicles Losing Momentum"
        subtitle="Declining VDP and intent signals — act before they stall"
        vehicles={losingMomentum}
        accent="red"
      />
    </div>
  );
}
