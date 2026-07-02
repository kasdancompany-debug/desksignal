import { getLostOpportunityDashboard } from "@/lib/lost-opportunity";
import { getMarketingAttribution } from "@/lib/marketing-attribution";
import { getShopperIntelligence } from "@/lib/shopper-intelligence";
import {
  chartData,
  dashboardStats,
  dealershipSettings,
  visitorSessions,
} from "@/lib/placeholder-data";
import type { CampaignMetrics } from "@/lib/marketing-attribution/types";
import type { VehicleIntelligence } from "@/lib/shopper-intelligence/types";

export interface ConsultantDataSnapshot {
  dealershipName: string;
  shopper: ReturnType<typeof getShopperIntelligence>;
  marketing: ReturnType<typeof getMarketingAttribution>;
  lost: ReturnType<typeof getLostOpportunityDashboard>;
  leadStats: {
    avgScore: number;
    hotCount: number;
    buyNowCount: number;
    warmCount: number;
    coldCount: number;
    financeIntentRate: number;
  };
  salesTrend: {
    visitorChangePct: number;
    vdpChangePct: number;
    formChangePct: number;
    sevenDayVisitors: number;
    sevenDayFormStarts: number;
  };
  topVehicle: VehicleIntelligence;
  coolingVehicle: VehicleIntelligence;
  bestCampaign: CampaignMetrics;
  worstPaidCampaign: CampaignMetrics;
}

function vehicleLabel(v: VehicleIntelligence): string {
  return `${v.year} ${v.make} ${v.model} ${v.trim}`.trim();
}

function pctChange(current: number, prior: number): number {
  if (prior === 0) return 0;
  return Math.round(((current - prior) / prior) * 100);
}

export function gatherConsultantData(): ConsultantDataSnapshot {
  const shopper = getShopperIntelligence(30);
  const marketing = getMarketingAttribution(30);
  const lost = getLostOpportunityDashboard();

  const hotCount = visitorSessions.filter(
    (s) => s.leadScore === "hot" || s.leadScore === "buy_now"
  ).length;
  const buyNowCount = visitorSessions.filter((s) => s.leadScore === "buy_now").length;
  const warmCount = visitorSessions.filter((s) => s.leadScore === "warm").length;
  const coldCount = visitorSessions.filter((s) => s.leadScore === "cold").length;
  const avgScore =
    visitorSessions.length > 0
      ? Math.round(
          visitorSessions.reduce((s, v) => s + v.score, 0) / visitorSessions.length
        )
      : dashboardStats.avgLeadScore;

  const financeSessions = visitorSessions.filter((s) => s.score >= 50).length;
  const financeIntentRate =
    visitorSessions.length > 0
      ? Math.round((financeSessions / visitorSessions.length) * 100)
      : 0;

  const recent = chartData.slice(-3);
  const prior = chartData.slice(-6, -3);
  const recentVisitors = recent.reduce((s, d) => s + d.visitors, 0);
  const priorVisitors = prior.reduce((s, d) => s + d.visitors, 0);
  const recentVdp = recent.reduce((s, d) => s + d.vinViews, 0);
  const priorVdp = prior.reduce((s, d) => s + d.vinViews, 0);
  const recentForms = recent.reduce((s, d) => s + d.formStarts, 0);
  const priorForms = prior.reduce((s, d) => s + d.formStarts, 0);

  const paidCampaigns = marketing.bestCampaigns.filter((c) => c.spend > 0);
  const allPaid = [...marketing.bestCampaigns, ...marketing.worstCampaigns]
    .filter((c) => c.spend > 0)
    .reduce((map, c) => map.set(c.id, c), new Map<string, CampaignMetrics>());

  const paidList = [...allPaid.values()];
  const bestCampaign =
    [...paidList].sort(
      (a, b) => (a.costPerIntent ?? Infinity) - (b.costPerIntent ?? Infinity)
    )[0] ?? paidCampaigns[0];

  const worstPaidCampaign =
    [...paidList].sort((a, b) => b.costPerIntent! - a.costPerIntent!)[0] ??
    paidCampaigns[paidCampaigns.length - 1];

  const topVehicle = shopper.mostWanted[0] ?? shopper.vehicles[0];
  const coolingVehicle =
    shopper.losingMomentum[0] ??
    [...shopper.vehicles].sort((a, b) => a.momentumPct - b.momentumPct)[0];

  return {
    dealershipName: dealershipSettings.name,
    shopper,
    marketing,
    lost,
    leadStats: {
      avgScore,
      hotCount,
      buyNowCount,
      warmCount,
      coldCount,
      financeIntentRate,
    },
    salesTrend: {
      visitorChangePct: pctChange(recentVisitors, priorVisitors),
      vdpChangePct: pctChange(recentVdp, priorVdp),
      formChangePct: pctChange(recentForms, priorForms),
      sevenDayVisitors: chartData.reduce((s, d) => s + d.visitors, 0),
      sevenDayFormStarts: chartData.reduce((s, d) => s + d.formStarts, 0),
    },
    topVehicle,
    coolingVehicle,
    bestCampaign,
    worstPaidCampaign,
  };
}

export { vehicleLabel };
