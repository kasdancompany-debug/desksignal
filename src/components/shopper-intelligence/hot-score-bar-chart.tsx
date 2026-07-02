"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { VehicleIntelligence } from "@/lib/shopper-intelligence/types";

interface HotScoreBarChartProps {
  vehicles: VehicleIntelligence[];
}

function scoreColor(score: number): string {
  if (score >= 75) return "hsl(142, 71%, 40%)";
  if (score >= 55) return "hsl(221, 83%, 53%)";
  if (score >= 35) return "hsl(38, 92%, 50%)";
  return "hsl(0, 0%, 65%)";
}

export function HotScoreBarChart({ vehicles }: HotScoreBarChartProps) {
  const data = vehicles.map((v) => ({
    name: `${v.year} ${v.model}`,
    score: v.hotInventoryScore,
    fullName: `${v.year} ${v.make} ${v.model} ${v.trim}`,
  }));

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            angle={-35}
            textAnchor="end"
            height={60}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            label={{ value: "Hot Score", angle: -90, position: "insideLeft", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value) => [`${value}/100`, "Hot Inventory Score"]}
            labelFormatter={(_, payload) =>
              payload?.[0]?.payload?.fullName ?? ""
            }
          />
          <Bar dataKey="score" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={scoreColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
