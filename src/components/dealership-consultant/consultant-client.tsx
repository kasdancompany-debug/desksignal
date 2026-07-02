"use client";

import { useCallback, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Car,
  DollarSign,
  Loader2,
  Megaphone,
  RefreshCw,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ACTION_LABELS,
  type ConsultantAnalysisSection,
  type ConsultantHealth,
  type ConsultantRecommendation,
  type DealershipConsultation,
} from "@/lib/dealership-consultant/types";
import { CopyBriefingButton } from "@/components/morning-briefing/copy-briefing-button";
import { cn } from "@/lib/utils";

interface ConsultantClientProps {
  initialConsultation: DealershipConsultation;
}

const SECTION_ICONS: Record<ConsultantAnalysisSection["id"], React.ElementType> = {
  inventory: Car,
  leads: Target,
  marketing: Megaphone,
  sales: BarChart3,
};

const HEALTH_CONFIG: Record<
  ConsultantHealth,
  { label: string; className: string }
> = {
  strong: {
    label: "Strong",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  mixed: {
    label: "Mixed",
    className:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  },
  needs_attention: {
    label: "Needs Attention",
    className:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
  },
};

const PRIORITY_STYLES: Record<
  ConsultantRecommendation["priority"],
  string
> = {
  high: "border-l-red-500",
  medium: "border-l-amber-500",
  low: "border-l-muted-foreground",
};

const ACTION_ICONS: Record<string, React.ElementType> = {
  increase_budget: TrendingUp,
  decrease_budget: TrendingDown,
  feature_vehicle: Car,
  payment_focused_ad: DollarSign,
  reprice_vehicle: TrendingDown,
  pause_campaign: TrendingDown,
  bdc_outreach: Users,
  front_line_vehicle: Car,
};

function formatRecommendationsCopy(consultation: DealershipConsultation): string {
  const lines = [
    "AI DEALERSHIP CONSULTANT — RECOMMENDATIONS",
    consultation.dealershipName,
    consultation.headline,
    "",
  ];

  consultation.recommendations.forEach((rec, i) => {
    lines.push(`${i + 1}. ${rec.title} [${rec.priority.toUpperCase()}]`);
    lines.push(`   Why: ${rec.reasoning}`);
    lines.push(`   Expected impact: ${rec.expectedImpact}`);
    lines.push("");
  });

  return lines.join("\n");
}

function AnalysisCard({ section }: { section: ConsultantAnalysisSection }) {
  const Icon = SECTION_ICONS[section.id];

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-primary" />
          {section.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {section.summary}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {section.insights.map((insight) => (
            <div
              key={insight.label}
              className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2"
            >
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                {insight.label}
              </p>
              <p className="text-sm font-semibold tabular-nums">{insight.value}</p>
              {insight.trend && (
                <p
                  className={cn(
                    "mt-0.5 flex items-center gap-0.5 text-[10px]",
                    insight.trendUp === true && "text-emerald-600",
                    insight.trendUp === false && "text-red-600",
                    insight.trendUp === undefined && "text-muted-foreground"
                  )}
                >
                  {insight.trendUp === true && (
                    <TrendingUp className="h-3 w-3" />
                  )}
                  {insight.trendUp === false && (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {insight.trend}
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecommendationCard({ rec }: { rec: ConsultantRecommendation }) {
  const ActionIcon = ACTION_ICONS[rec.actionType] ?? Sparkles;

  return (
    <Card
      className={cn(
        "overflow-hidden border-border/60 border-l-4 shadow-sm",
        PRIORITY_STYLES[rec.priority]
      )}
    >
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <ActionIcon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="font-semibold leading-snug">{rec.title}</p>
              {rec.target && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Target: {rec.target}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant={rec.priority === "high" ? "destructive" : "secondary"}
              className="text-[10px] uppercase"
            >
              {rec.priority}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              {ACTION_LABELS[rec.actionType]}
            </Badge>
            <Badge variant="outline" className="text-[10px] tabular-nums">
              {rec.confidence}% confidence
            </Badge>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg border border-border/50 bg-muted/20 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Reasoning
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{rec.reasoning}</p>
          </div>
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-primary">
              <ArrowUpRight className="h-3 w-3" />
              Expected Impact
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{rec.expectedImpact}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ConsultantClient({ initialConsultation }: ConsultantClientProps) {
  const [consultation, setConsultation] =
    useState<DealershipConsultation>(initialConsultation);
  const [loading, setLoading] = useState(false);

  const health = HEALTH_CONFIG[consultation.overallHealth];

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/consultant/analyze");
      if (res.ok) {
        const data = (await res.json()) as DealershipConsultation;
        setConsultation(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <>
      <PageHeader
        title="AI Dealership Consultant"
        description="Analyzes your inventory, leads, marketing, and sales trends — then tells you what to do"
        badge="AI Powered"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={refresh}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Re-analyze
            </Button>
            <CopyBriefingButton
              text={formatRecommendationsCopy(consultation)}
              label="Copy Recommendations"
            />
          </div>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <Card className="overflow-hidden border-border/60 bg-gradient-to-br from-violet-50/40 via-card to-indigo-50/20 dark:from-violet-950/15 dark:to-indigo-950/10">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold">Consultant Summary</h2>
                  <Badge className={cn("border", health.className)}>
                    {health.label}
                  </Badge>
                </div>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-foreground/90">
                  {consultation.headline}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {consultation.recommendations.length} recommendations ·{" "}
                  {consultation.dealershipName}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Sparkles className="h-4 w-4 text-primary" />
            Analysis
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {consultation.sections.map((section) => (
              <AnalysisCard key={section.id} section={section} />
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold">
            Recommendations ({consultation.recommendations.length})
          </h2>
          <p className="text-sm text-muted-foreground">
            Each action includes reasoning based on your live data and an
            estimated impact if you execute this week.
          </p>
          <div className="grid gap-4">
            {consultation.recommendations.map((rec) => (
              <RecommendationCard key={rec.id} rec={rec} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
