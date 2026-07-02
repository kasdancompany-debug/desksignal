import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { HighIntentAlertCard } from "@/components/high-intent-alert-card";
import { TodayFocus } from "@/components/dashboard/today-focus";
import { getHighIntentAlerts } from "@/lib/alerts/high-intent";
import { getMorningBriefing } from "@/lib/morning-briefing";
import { getDailyManagerReport } from "@/lib/daily-manager-report";
import { getLostOpportunityDashboard } from "@/lib/lost-opportunity";
import { dashboardStats } from "@/lib/placeholder-data";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const morningBriefing = getMorningBriefing("Rob");
  const managerReport = getDailyManagerReport("Rob");
  const lost = getLostOpportunityDashboard();
  const highIntentAlerts = (await getHighIntentAlerts()).slice(0, 2);

  const lostCount = Math.min(3, lost.summary.totalOpportunities);
  const lostRevenue = Math.round(lost.summary.totalLostRevenue * 0.35);

  return (
    <>
      <PageHeader
        title="Today"
        description="Hot shoppers, recoverable leads, and inventory to push — nothing else until these are done"
        badge="Live"
      />

      <div className="flex-1 space-y-8 p-6">
        <TodayFocus
          briefing={morningBriefing}
          managerReport={managerReport}
          lostCount={lostCount}
          lostRevenue={lostRevenue}
          buyNowCount={dashboardStats.buyNowLeads}
        />

        {highIntentAlerts.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Call these shoppers first</h2>
              <Link
                href="/opportunity-feed"
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                All opportunities <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {highIntentAlerts.map((alert) => (
                <HighIntentAlertCard key={alert.id} alert={alert} compact />
              ))}
            </div>
          </section>
        )}

        <div className="rounded-lg border border-dashed border-border/60 px-4 py-3 text-center">
          <p className="text-xs text-muted-foreground">
            Need deeper analytics?{" "}
            <Link href="/shopper-intelligence" className="text-primary hover:underline">
              Shopper Intelligence
            </Link>
            {" · "}
            <Link href="/morning-briefing" className="text-primary hover:underline">
              Morning Briefing
            </Link>
            {" · "}
            <Link href="/salesperson-intelligence" className="text-primary hover:underline">
              Team performance
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
