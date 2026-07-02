import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LeadInsight } from "@/lib/insights/types";

interface LeadInsightCardProps {
  insight: LeadInsight;
  compact?: boolean;
}

export function LeadInsightCard({ insight, compact = false }: LeadInsightCardProps) {
  return (
    <Card className="border-border/60 border-l-4 border-l-primary shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Insight
          </CardTitle>
          <Badge variant="outline" className="text-[10px] font-normal">
            {insight.provider}
          </Badge>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          {insight.visitorId}
          {insight.vin && ` · ${insight.vin}`}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{insight.summary}</p>

        {!compact && (
          <div className="grid gap-3 sm:grid-cols-2">
            <InsightDetail label="Visit pattern" value={insight.visitFrequency} />
            <InsightDetail label="Shopping stage" value={insight.shoppingStage} />
            <InsightDetail
              label="Vehicles viewed"
              value={insight.vehiclesViewed.join(", ") || "None detected"}
            />
            <InsightDetail
              label="High-intent actions"
              value={insight.highestIntentActions.join(" · ") || "Browsing only"}
            />
          </div>
        )}

        <div className="rounded-lg bg-primary/5 px-3 py-2.5">
          <p className="text-xs font-medium text-primary">Recommended action</p>
          <p className="mt-0.5 text-sm">{insight.recommendedAction}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm">{value}</p>
    </div>
  );
}
