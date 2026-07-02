import Link from "next/link";
import { Zap, Clock, RotateCcw, MapPin, Monitor } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { formatRelativeTime } from "@/lib/format";
import type { HighIntentAlert } from "@/lib/alerts/high-intent";

interface HighIntentAlertCardProps {
  alert: HighIntentAlert;
  compact?: boolean;
}

export function HighIntentAlertCard({ alert, compact = false }: HighIntentAlertCardProps) {
  return (
    <Card className="overflow-hidden border-border/60 border-l-4 border-l-amber-500 shadow-sm">
      <CardContent className="p-0">
        <div className="flex items-center justify-between gap-3 border-b bg-amber-50/80 px-4 py-2.5 dark:bg-amber-950/30">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-bold tracking-widest text-amber-800 dark:text-amber-300">
              HIGH INTENT ALERT
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LeadScoreBadge score={alert.leadScore} numericScore={alert.score} />
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(alert.createdAt)}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Visitor viewed
            </p>
            <ul className="mt-2 space-y-1">
              {alert.vehiclesViewed.map((vehicle) => (
                <li
                  key={vehicle}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  {vehicle}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">{alert.visitCount} visits</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">{alert.totalMinutes} minutes total</span>
            </div>
          </div>

          {alert.intentSignals.length > 0 && (
            <div className="space-y-1.5">
              {alert.intentSignals.map((signal) => (
                <Badge
                  key={signal}
                  variant="outline"
                  className="border-amber-200 bg-amber-50/50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  {signal}
                </Badge>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-amber-200/60 bg-amber-50/40 px-4 py-3 dark:border-amber-800/40 dark:bg-amber-950/20">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Recommended Action
            </p>
            <p className="mt-1 text-sm font-medium">{alert.recommendedAction}</p>
          </div>

          {!compact && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono">{alert.visitorId}</span>
                {alert.device && (
                  <span className="flex items-center gap-1">
                    <Monitor className="h-3 w-3" />
                    {alert.device}
                  </span>
                )}
                {alert.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {alert.location}
                  </span>
                )}
              </div>
              <Link
                href={`/sessions`}
                className="font-medium text-primary hover:underline"
              >
                View session →
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
