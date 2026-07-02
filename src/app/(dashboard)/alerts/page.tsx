import { PageHeader } from "@/components/layout/page-header";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { HighIntentAlertCard } from "@/components/high-intent-alert-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { leadAlerts } from "@/lib/placeholder-data";
import { formatRelativeTime } from "@/lib/format";
import { getHighIntentAlerts } from "@/lib/alerts/high-intent";
import type { EventType } from "@/types";
import {
  FileText,
  Phone,
  RotateCcw,
  Eye,
  Car,
  MousePointerClick,
  DollarSign,
  Search,
  GitCompare,
} from "lucide-react";

export const metadata = {
  title: "Lead Alerts",
};

const eventIcons: Partial<Record<EventType, React.ElementType>> = {
  page_view: MousePointerClick,
  vin_view: Eye,
  form_start: FileText,
  form_submit: FileText,
  click_to_call: Phone,
  return_visit: RotateCcw,
  finance_click: DollarSign,
  trade_click: DollarSign,
  payment_click: DollarSign,
  inventory_search: Search,
  model_compare: GitCompare,
};

const eventLabels: Partial<Record<EventType, string>> = {
  page_view: "Page View",
  vin_view: "VIN View",
  form_start: "Form Start",
  form_submit: "Form Submit",
  click_to_call: "Click-to-Call",
  return_visit: "Return Visit",
  finance_click: "Finance Click",
  trade_click: "Trade Click",
  payment_click: "Payment Click",
  inventory_search: "Inventory Search",
  model_compare: "Model Compare",
};

const DefaultIcon = Car;

function getEventIcon(type: EventType) {
  return eventIcons[type] ?? DefaultIcon;
}

function getEventLabel(type: EventType) {
  return eventLabels[type] ?? type;
}

function alertBorderClass(alert: (typeof leadAlerts)[0]) {
  if (alert.priority === "high") {
    return "border-l-violet-500 bg-violet-50/30 dark:bg-violet-950/20";
  }
  if (alert.threshold === 50) {
    return "border-l-red-500 bg-red-50/30 dark:bg-red-950/10";
  }
  return "border-l-red-500";
}

export default async function AlertsPage() {
  const highIntentAlerts = await getHighIntentAlerts();
  const unacknowledged = leadAlerts.filter((a) => !a.acknowledged);
  const acknowledged = leadAlerts.filter((a) => a.acknowledged);

  return (
    <>
      <PageHeader
        title="Lead Alerts"
        description="High-intent visitor actions that need your attention"
        badge={`${unacknowledged.length} new`}
      />

      <div className="flex-1 space-y-6 p-6">
        {highIntentAlerts.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              High Intent Alerts
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {highIntentAlerts.map((alert) => (
                <HighIntentAlertCard key={alert.id} alert={alert} />
              ))}
            </div>
          </section>
        )}

        {unacknowledged.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              New Alerts
            </h2>
            <div className="space-y-3">
              {unacknowledged.map((alert) => {
                const Icon = getEventIcon(alert.type);
                return (
                  <Card
                    key={alert.id}
                    className={`border-l-4 border-border/60 shadow-sm ${alertBorderClass(alert)}`}
                  >
                    <CardContent className="flex items-start gap-4 p-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                          alert.priority === "high"
                            ? "bg-violet-100 dark:bg-violet-950"
                            : "bg-red-50 dark:bg-red-950"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${
                            alert.priority === "high"
                              ? "text-violet-600 dark:text-violet-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{alert.title}</p>
                              {alert.priority === "high" && (
                                <Badge className="bg-violet-600 text-white hover:bg-violet-600">
                                  High Priority
                                </Badge>
                              )}
                            </div>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              {alert.description}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <LeadScoreBadge
                              score={alert.leadScore}
                              numericScore={alert.score}
                            />
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <Badge variant="outline" className="text-xs">
                            {getEventLabel(alert.type)}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {alert.visitorId}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(alert.createdAt)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Acknowledged
          </h2>
          <div className="space-y-3">
            {acknowledged.map((alert) => {
              const Icon = getEventIcon(alert.type);
              return (
                <Card
                  key={alert.id}
                  className="border-border/60 opacity-75 shadow-sm"
                >
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-muted-foreground">
                            {alert.title}
                          </p>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {alert.description}
                          </p>
                        </div>
                        <LeadScoreBadge score={alert.leadScore} />
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <Badge variant="outline" className="text-xs">
                          {getEventLabel(alert.type)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(alert.createdAt)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
