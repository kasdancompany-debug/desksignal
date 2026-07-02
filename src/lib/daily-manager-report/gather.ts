import { getLostOpportunityDashboard } from "@/lib/lost-opportunity";
import { getMarketingAttribution } from "@/lib/marketing-attribution";
import { getMorningBriefing } from "@/lib/morning-briefing";
import { getShopperIntelligence } from "@/lib/shopper-intelligence";
import { visitorSessions } from "@/lib/placeholder-data";
import type { DailyManagerReportMetrics } from "./types";

function scaleDaily(total30: number): number {
  return Math.round(total30 / 30);
}

function pctChange(current: number, prior: number): number {
  if (prior === 0) return 0;
  return Math.round(((current - prior) / prior) * 100);
}

export function gatherDailyMetrics(): DailyManagerReportMetrics {
  const briefing = getMorningBriefing();
  const shopper = getShopperIntelligence(7);
  const marketing = getMarketingAttribution(30);
  const lost = getLostOpportunityDashboard();

  const buyNow = visitorSessions.filter((s) => s.leadScore === "buy_now").length;
  const warm = visitorSessions.filter((s) => s.leadScore === "warm").length;
  const returnVisitors = visitorSessions.filter((s) => s.isReturnVisitor).length;
  const returnPct =
    visitorSessions.length > 0
      ? Math.round((returnVisitors / visitorSessions.length) * 100)
      : 0;

  const avgScore =
    visitorSessions.length > 0
      ? Math.round(
          visitorSessions.reduce((s, v) => s + v.score, 0) / visitorSessions.length
        )
      : 48;

  const topShopper = shopper.mostWanted[0];
  const coolingShopper = shopper.losingMomentum[0];
  const topLost = lost.opportunities[0];

  const paidChannels = marketing.channels.filter((c) => c.spend > 0);
  const bestPaid = [...paidChannels].sort(
    (a, b) => (a.costPerIntent ?? Infinity) - (b.costPerIntent ?? Infinity)
  )[0];
  const weakestPaid = [...paidChannels].sort(
    (a, b) => b.costPerIntent! - a.costPerIntent!
  )[0];

  const dailyPaidSpend = scaleDaily(marketing.totalSpend);
  const dailyPaidLeads = scaleDaily(
    paidChannels.reduce((s, c) => s + c.formSubmits, 0)
  );

  const visitors = briefing.stats.visitors;
  const vdpViews = briefing.stats.vehicleDetailViews;

  return {
    visitors,
    visitorsChangePct: pctChange(visitors, 219),
    vehicleDetailViews: vdpViews,
    vdpChangePct: pctChange(vdpViews, 36),
    hotShoppers: briefing.stats.hotShoppers,
    buyNowLeads: Math.max(2, Math.round(buyNow * 0.4)),
    warmLeads: Math.max(3, warm),
    financeLeads: briefing.stats.financeLeads,
    formStarts: briefing.stats.formStarts,
    formSubmits: 1,
    avgLeadScore: avgScore,
    returnVisitorPct: returnPct,
    topVehicle: briefing.topVehicle.label,
    topVehicleVdpViews: topShopper?.vdpViews ?? 18,
    coolingVehicle: briefing.coolingVehicle.label,
    coolingVehicleMomentumPct: briefing.coolingVehicle.momentumPct ?? -18,
    lostOpportunityCount: Math.min(3, lost.summary.totalOpportunities),
    lostRevenueEstimate: Math.round(lost.summary.totalLostRevenue * 0.35),
    topLostVehicle: topLost?.vehicleLabel ?? "2024 Toyota Camry SE",
    bestChannel: bestPaid?.label ?? "Google Ads",
    bestChannelCostPerIntent: bestPaid?.costPerIntent ?? null,
    weakestChannel: weakestPaid?.label ?? "Meta Ads",
    paidSpendDaily: dailyPaidSpend,
    paidLeadsDaily: dailyPaidLeads,
  };
}
