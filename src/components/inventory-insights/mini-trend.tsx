"use client";

import { Line, LineChart, ResponsiveContainer } from "recharts";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrendDirection, TrendMetric } from "@/lib/inventory-insights/types";

export function MiniTrendSparkline({
  series,
  direction,
}: {
  series: number[];
  direction: TrendDirection;
}) {
  const data = series.map((value, i) => ({ i, value }));
  const stroke =
    direction === "up"
      ? "hsl(142, 71%, 45%)"
      : direction === "down"
        ? "hsl(0, 72%, 51%)"
        : "hsl(var(--muted-foreground))";

  return (
    <div className="h-8 w-20">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendBadge({
  direction,
  changePct,
}: {
  direction: TrendDirection;
  changePct: number;
}) {
  const Icon =
    direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium",
        direction === "up" && "text-emerald-600",
        direction === "down" && "text-red-500",
        direction === "flat" && "text-muted-foreground"
      )}
    >
      <Icon className="h-3 w-3" />
      {changePct > 0 ? "+" : ""}
      {changePct}%
    </span>
  );
}
