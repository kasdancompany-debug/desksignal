"use client";

import dynamic from "next/dynamic";
import type { ChartDataPoint } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const VisitorChartInner = dynamic(
  () => import("./visitor-chart-inner").then((m) => m.VisitorChartInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
        Loading chart...
      </div>
    ),
  }
);

interface VisitorChartProps {
  data: ChartDataPoint[];
}

export function VisitorChart({ data }: VisitorChartProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Visitor Activity — Last 7 Days
        </CardTitle>
      </CardHeader>
      <CardContent>
        <VisitorChartInner data={data} />
      </CardContent>
    </Card>
  );
}
