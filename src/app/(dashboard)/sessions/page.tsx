import { PageHeader } from "@/components/layout/page-header";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { LeadInsightCard } from "@/components/lead-insight-card";
import { HighIntentAlertCard } from "@/components/high-intent-alert-card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { visitorSessions } from "@/lib/placeholder-data";
import { formatDate } from "@/lib/format";
import { generateLeadInsight } from "@/lib/insights/generate";
import { getHighIntentAlerts } from "@/lib/alerts/high-intent";

export const metadata = {
  title: "Visitor Sessions",
};

export default async function SessionsPage() {
  const highIntentAlerts = await getHighIntentAlerts();
  const hotVisitorIds = [
    ...new Set(
      visitorSessions
        .filter((s) => s.leadScore === "hot" || s.leadScore === "buy_now")
        .map((s) => s.visitorId)
    ),
  ];

  const insights = (
    await Promise.all(hotVisitorIds.map((id) => generateLeadInsight(id)))
  ).filter((i) => i !== null);

  return (
    <>
      <PageHeader
        title="Visitor Sessions"
        description="Anonymous browsing sessions tracked on your dealership website"
        badge={`${visitorSessions.length} sessions`}
      />

      <div className="flex-1 space-y-6 p-6">
        {highIntentAlerts.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-semibold">High Intent Alerts</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {highIntentAlerts.map((alert) => (
                <HighIntentAlertCard key={alert.id} alert={alert} />
              ))}
            </div>
          </section>
        )}

        {insights.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-semibold">
              AI Insights — Hot Shoppers
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {insights.map((insight) => (
                <LeadInsightCard key={insight.visitorId} insight={insight} />
              ))}
            </div>
          </section>
        )}

        <div className="rounded-lg border border-border/60 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Visitor ID</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-center">Pages</TableHead>
                <TableHead className="text-center">Vehicles</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Return</TableHead>
                <TableHead>Lead Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visitorSessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="font-mono text-xs">
                    {session.visitorId}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(session.startedAt)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(session.lastActiveAt)}
                  </TableCell>
                  <TableCell className="text-center">{session.pageViews}</TableCell>
                  <TableCell className="text-center">
                    {session.vehiclesViewed}
                  </TableCell>
                  <TableCell className="text-sm">{session.source}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {session.device}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{session.location}</TableCell>
                  <TableCell>
                    {session.isReturnVisitor ? (
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300">
                        Yes
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <LeadScoreBadge score={session.leadScore} />
                      <span className="text-xs font-medium text-muted-foreground">
                        {session.score}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
