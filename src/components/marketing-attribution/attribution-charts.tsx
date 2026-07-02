"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChannelMetrics } from "@/lib/marketing-attribution/types";

const CHANNEL_COLORS: Record<string, string> = {
  "Google Ads": "hsl(221, 83%, 53%)",
  "Meta Ads": "hsl(262, 83%, 58%)",
  "Organic Search": "hsl(142, 71%, 45%)",
  "Direct Traffic": "hsl(38, 92%, 50%)",
  "Email Campaigns": "hsl(199, 89%, 48%)",
};

export function VisitorsByChannelChart({
  channels,
}: {
  channels: ChannelMetrics[];
}) {
  const data = channels.map((c) => ({
    name: c.label,
    visitors: c.visitors,
    fill: CHANNEL_COLORS[c.label] ?? "hsl(var(--primary))",
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            angle={-25}
            textAnchor="end"
            height={50}
          />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="visitors" name="Visitors" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FunnelByChannelChart({
  data,
}: {
  data: Array<{
    channel: string;
    visitors: number;
    vinViews: number;
    financeClicks: number;
    formStarts: number;
    formSubmits: number;
  }>;
}) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis
            dataKey="channel"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            angle={-25}
            textAnchor="end"
            height={50}
          />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend />
          <Bar dataKey="visitors" name="Visitors" fill="hsl(221, 83%, 53%)" />
          <Bar dataKey="vinViews" name="VIN Views" fill="hsl(142, 71%, 45%)" />
          <Bar dataKey="financeClicks" name="Finance" fill="hsl(38, 92%, 50%)" />
          <Bar dataKey="formStarts" name="Form Starts" fill="hsl(262, 83%, 58%)" />
          <Bar dataKey="formSubmits" name="Form Submits" fill="hsl(199, 89%, 48%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChannelTrendChart({
  data,
}: {
  data: Array<{
    date: string;
    googleAds: number;
    metaAds: number;
    organic: number;
    direct: number;
    email: number;
  }>;
}) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval={4}
          />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend />
          <Line type="monotone" dataKey="googleAds" name="Google Ads" stroke={CHANNEL_COLORS["Google Ads"]} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="metaAds" name="Meta Ads" stroke={CHANNEL_COLORS["Meta Ads"]} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="organic" name="Organic" stroke={CHANNEL_COLORS["Organic Search"]} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="direct" name="Direct" stroke={CHANNEL_COLORS["Direct Traffic"]} strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="email" name="Email" stroke={CHANNEL_COLORS["Email Campaigns"]} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CostPerIntentChart({ channels }: { channels: ChannelMetrics[] }) {
  const data = channels
    .filter((c) => c.costPerIntent != null)
    .map((c) => ({
      name: c.label,
      costPerIntent: c.costPerIntent,
      fill: CHANNEL_COLORS[c.label],
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
        No paid channel data
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
          <Tooltip
            formatter={(value) => [`$${value}`, "Cost per intent"]}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="costPerIntent" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.fill ?? "hsl(var(--primary))"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
