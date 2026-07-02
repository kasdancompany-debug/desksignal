import { Badge } from "@/components/ui/badge";
import type { LeadScore } from "@/types";
import { tierLabel } from "@/lib/scoring/engine";
import { cn } from "@/lib/utils";

const styles: Record<LeadScore, string> = {
  buy_now:
    "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-700",
  hot: "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
  warm: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  cold: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

interface LeadScoreBadgeProps {
  score: LeadScore;
  className?: string;
  numericScore?: number;
}

export function LeadScoreBadge({
  score,
  className,
  numericScore,
}: LeadScoreBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", styles[score], className)}
    >
      {tierLabel(score)}
      {numericScore != null && (
        <span className="ml-1 opacity-70">({numericScore})</span>
      )}
    </Badge>
  );
}
