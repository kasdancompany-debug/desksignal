import { salespeople } from "@/lib/opportunity-feed";
import {
  calculatePerformanceScore,
  SALESPERSON_STATS,
} from "./metrics";
import { generateCoaching } from "./coaching";
import type {
  SalespersonIntelligenceDashboard,
  SalespersonMetrics,
  SalespersonSpotlight,
} from "./types";

export type {
  SalespersonIntelligenceDashboard,
  SalespersonMetrics,
  CoachingRecommendation,
} from "./types";

function buildMetrics(): SalespersonMetrics[] {
  const metrics: SalespersonMetrics[] = [];

  for (const sp of salespeople) {
    const stats = SALESPERSON_STATS.find((s) => s.id === sp.id);
    if (!stats) continue;

    const showRate =
      stats.appointmentsSet > 0
        ? Math.round((stats.appointmentsShown / stats.appointmentsSet) * 100)
        : 0;
    const closingRate =
      stats.leadsAssigned > 0
        ? Math.round((stats.vehiclesSold / stats.leadsAssigned) * 1000) / 10
        : 0;

    metrics.push({
      id: sp.id,
      name: sp.name,
      initials: sp.initials,
      leadsAssigned: stats.leadsAssigned,
      avgResponseTimeMinutes: stats.avgResponseTimeMinutes,
      appointmentsSet: stats.appointmentsSet,
      appointmentsShown: stats.appointmentsShown,
      vehiclesSold: stats.vehiclesSold,
      showRate,
      closingRate,
      performanceScore: calculatePerformanceScore({
        vehiclesSold: stats.vehiclesSold,
        appointmentsShown: stats.appointmentsShown,
        appointmentsSet: stats.appointmentsSet,
        closingRate,
        avgResponseTimeMinutes: stats.avgResponseTimeMinutes,
        showRate,
      }),
      rank: 0,
    });
  }

  metrics.sort((a, b) => b.performanceScore - a.performanceScore);
  metrics.forEach((m, i) => {
    m.rank = i + 1;
  });

  return metrics;
}

function toSpotlight(
  rep: SalespersonMetrics,
  metricLabel: string,
  metricValue: string,
  detail: string
): SalespersonSpotlight {
  return {
    id: rep.id,
    name: rep.name,
    initials: rep.initials,
    metricLabel,
    metricValue,
    detail,
  };
}

export function getSalespersonIntelligence(
  periodDays = 30
): SalespersonIntelligenceDashboard {
  const salespeopleMetrics = buildMetrics();

  const topPerformer = salespeopleMetrics[0];
  const fastestResponder = [...salespeopleMetrics].sort(
    (a, b) => a.avgResponseTimeMinutes - b.avgResponseTimeMinutes
  )[0];
  const highestClosing = [...salespeopleMetrics].sort(
    (a, b) => b.closingRate - a.closingRate
  )[0];

  const totalLeads = salespeopleMetrics.reduce((s, r) => s + r.leadsAssigned, 0);
  const totalSet = salespeopleMetrics.reduce((s, r) => s + r.appointmentsSet, 0);
  const totalShown = salespeopleMetrics.reduce(
    (s, r) => s + r.appointmentsShown,
    0
  );
  const totalSold = salespeopleMetrics.reduce((s, r) => s + r.vehiclesSold, 0);
  const avgResponse = Math.round(
    salespeopleMetrics.reduce((s, r) => s + r.avgResponseTimeMinutes, 0) /
      salespeopleMetrics.length
  );

  return {
    periodDays,
    teamTotals: {
      leadsAssigned: totalLeads,
      appointmentsSet: totalSet,
      appointmentsShown: totalShown,
      vehiclesSold: totalSold,
      avgResponseTimeMinutes: avgResponse,
      teamClosingRate:
        totalLeads > 0
          ? Math.round((totalSold / totalLeads) * 1000) / 10
          : 0,
    },
    salespeople: salespeopleMetrics,
    spotlights: {
      topPerformer: toSpotlight(
        topPerformer,
        "Performance score",
        String(topPerformer.performanceScore),
        `${topPerformer.vehiclesSold} vehicles sold · ${topPerformer.appointmentsShown} appointments shown`
      ),
      fastestResponder: toSpotlight(
        fastestResponder,
        "Avg response time",
        `${fastestResponder.avgResponseTimeMinutes} min`,
        `${fastestResponder.leadsAssigned} leads handled · ${fastestResponder.closingRate}% close rate`
      ),
      highestClosingRate: toSpotlight(
        highestClosing,
        "Closing rate",
        `${highestClosing.closingRate}%`,
        `${highestClosing.vehiclesSold} sold from ${highestClosing.leadsAssigned} leads`
      ),
    },
    coaching: generateCoaching(salespeopleMetrics),
  };
}
