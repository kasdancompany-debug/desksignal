import { visitorInsightProfiles } from "@/lib/insights/mock-profiles";
import { vehicleViews } from "@/lib/placeholder-data";
import { lostOpportunityProfiles } from "./seed";
import {
  buildAbandonmentSignals,
  formatVehicleLabel,
  isLostOpportunity,
  primaryVehicle,
} from "./detect";
import {
  buildFollowUpRecommendations,
  estimateDealProbability,
  estimateGrossProfit,
  estimateLostRevenue,
} from "./estimate";
import type {
  LostOpportunityDashboard,
  LostOpportunityItem,
} from "./types";

function allProfiles() {
  return { ...visitorInsightProfiles, ...lostOpportunityProfiles };
}

function lookupVehicle(vin?: string) {
  if (!vin) return undefined;
  return vehicleViews.find((v) => v.vin === vin);
}

function buildItem(
  visitorId: string,
  context: import("@/lib/insights/types").LeadInsightContext
): LostOpportunityItem {
  const primary = primaryVehicle(context);
  const vehicleLabel = primary ? formatVehicleLabel(primary) : "Unknown vehicle";
  const inventory = lookupVehicle(primary?.vin);
  const dealProbability = estimateDealProbability(context);
  const estimatedGrossProfit = estimateGrossProfit(inventory?.price);
  const lostRevenueEstimate = estimateLostRevenue(
    estimatedGrossProfit,
    dealProbability
  );

  return {
    id: `lost_${visitorId}`,
    visitorId,
    vehicleLabel,
    vehicleId: inventory?.id,
    vin: primary?.vin,
    stockNumber: inventory?.stockNumber,
    vehiclePrice: inventory?.price,
    intentScore: context.score,
    leadTier: context.tier,
    dealProbability,
    estimatedGrossProfit,
    lostRevenueEstimate,
    visitCount: context.visitCount,
    vehicleViewCount: primary?.viewCount ?? 0,
    lastSeenAt: context.lastSeenAt,
    source: context.source,
    device: context.device,
    location: context.location,
    abandonmentSignals: buildAbandonmentSignals(context),
    followUpRecommendations: buildFollowUpRecommendations(context, vehicleLabel),
  };
}

export function getLostOpportunityDashboard(): LostOpportunityDashboard {
  const profiles = allProfiles();
  const opportunities: LostOpportunityItem[] = [];

  for (const [visitorId, context] of Object.entries(profiles)) {
    if (!isLostOpportunity(context)) continue;
    opportunities.push(buildItem(visitorId, context));
  }

  opportunities.sort((a, b) => b.lostRevenueEstimate - a.lostRevenueEstimate);

  const totalLostRevenue = opportunities.reduce(
    (sum, o) => sum + o.lostRevenueEstimate,
    0
  );
  const totalGrossAtRisk = opportunities.reduce(
    (sum, o) => sum + o.estimatedGrossProfit,
    0
  );
  const avgDealProbability =
    opportunities.length > 0
      ? Math.round(
          (opportunities.reduce((sum, o) => sum + o.dealProbability, 0) /
            opportunities.length) *
            100
        )
      : 0;

  return {
    summary: {
      totalOpportunities: opportunities.length,
      totalLostRevenue,
      avgDealProbability,
      totalGrossAtRisk,
    },
    opportunities,
  };
}
