import type {
  InventoryInsightItem,
  InventoryRecommendation,
  InventoryRecommendationType,
  PricePosition,
  TrendDirection,
  TrendMetric,
} from "./types";
import { RECOMMENDATION_LABELS } from "./types";
import type { VehicleView } from "@/types";
import { INVENTORY_SEED, defaultSeed } from "./seed";

function trendDirection(pct: number): TrendDirection {
  if (pct > 3) return "up";
  if (pct < -3) return "down";
  return "flat";
}

function buildTrendSeries(base: number, momentumPct: number, points = 14): number[] {
  const series: number[] = [];
  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const factor = 1 + (momentumPct / 100) * (progress - 0.35);
    const noise = 0.92 + 0.08 * Math.sin(i * 1.1);
    series.push(Math.max(1, Math.round(base * factor * noise)));
  }
  return series;
}

function buildTrendMetric(base: number, momentumPct: number): TrendMetric {
  return {
    direction: trendDirection(momentumPct),
    changePct: momentumPct,
    series: buildTrendSeries(base, momentumPct),
  };
}

function resolvePricePosition(
  price: number | undefined,
  marketPrice: number
): { position: PricePosition; vsMarketPct: number } {
  if (!price || price <= 0) {
    return { position: "at_market", vsMarketPct: 0 };
  }
  const vsMarketPct =
    Math.round(((price - marketPrice) / marketPrice) * 1000) / 10;
  if (vsMarketPct > 2) return { position: "above_market", vsMarketPct };
  if (vsMarketPct < -2) return { position: "below_market", vsMarketPct };
  return { position: "at_market", vsMarketPct };
}

function calculateInterestScore(input: {
  views: number;
  formStarts: number;
  avgLeadScore: number;
  trafficMomentum: number;
  leadMomentum: number;
  daysInStock: number;
}): number {
  const viewScore = Math.min(30, (input.views / 150) * 30);
  const intentScore = Math.min(25, (input.formStarts / 20) * 25);
  const leadScore = (input.avgLeadScore / 100) * 25;
  const momentumBonus =
    ((input.trafficMomentum + input.leadMomentum) / 2 / 100) * 10;
  const agePenalty = Math.min(15, Math.max(0, (input.daysInStock - 30) / 3));

  return Math.round(
    Math.min(
      100,
      Math.max(5, viewScore + intentScore + leadScore + momentumBonus - agePenalty)
    )
  );
}

function addRecommendation(
  list: InventoryRecommendation[],
  type: InventoryRecommendationType,
  reasoning: string,
  priority: InventoryRecommendation["priority"]
) {
  if (list.some((r) => r.type === type)) return;
  list.push({
    type,
    label: RECOMMENDATION_LABELS[type],
    reasoning,
    priority,
  });
}

function buildRecommendations(
  item: InventoryInsightItem,
  formStarts: number
): InventoryRecommendation[] {
  const recs: InventoryRecommendation[] = [];
  const label = `${item.year} ${item.make} ${item.model} ${item.trim}`;
  const aged = item.daysInStock >= 45;
  const stale = item.daysInStock >= 35;
  const hot = item.interestScore >= 65;
  const warm = item.interestScore >= 45;
  const trafficUp = item.trafficTrend.direction === "up";
  const trafficDown = item.trafficTrend.direction === "down";
  const leadUp = item.leadScoreTrend.direction === "up";
  const overpriced = item.pricePosition === "above_market";
  const underpriced = item.pricePosition === "below_market";

  if (overpriced && (trafficDown || aged)) {
    addRecommendation(
      recs,
      "reduce_price",
      `Listed ${Math.abs(item.priceVsMarketPct)}% above market ($${item.price?.toLocaleString()} vs ~$${item.marketPrice?.toLocaleString()}). ${trafficDown ? "Traffic is declining" : `${item.daysInStock} days in stock`} — a price adjustment should lift VDP engagement.`,
      aged ? "high" : "medium"
    );
  } else if (aged && item.interestScore < 40) {
    addRecommendation(
      recs,
      "reduce_price",
      `${item.daysInStock} days on lot with interest score ${item.interestScore}/100. Shoppers are browsing but not converting — test a $500–$1,000 reduction to restart demand.`,
      "high"
    );
  }

  if (hot && (trafficUp || leadUp) && !overpriced) {
    addRecommendation(
      recs,
      "feature_in_ads",
      `Interest score ${item.interestScore}/100 with +${item.trafficTrend.changePct}% traffic trend. ${label} is a strong ad candidate — allocate budget before momentum fades.`,
      "high"
    );
  } else if (warm && underpriced && trafficUp) {
    addRecommendation(
      recs,
      "feature_in_ads",
      `Priced ${Math.abs(item.priceVsMarketPct)}% below market with rising traffic. Paid campaigns can accelerate already-strong organic demand on this unit.`,
      "medium"
    );
  }

  if (hot && !aged) {
    addRecommendation(
      recs,
      "move_to_front_line",
      `High shopper intent (${item.interestScore}/100) but lot placement may be limiting walk-in discovery. Moving ${label} to front-line visibility can convert digital interest to showroom traffic.`,
      item.interestScore >= 75 ? "high" : "medium"
    );
  } else if (warm && stale && trafficDown) {
    addRecommendation(
      recs,
      "move_to_front_line",
      `${item.daysInStock} days in stock with declining traffic. Physical repositioning plus fresh photos often lifts VDP views 15–25% without a price change.`,
      "medium"
    );
  }

  if (aged && warm && !overpriced) {
    addRecommendation(
      recs,
      "create_special_offer",
      `${item.daysInStock} days in stock with moderate interest (${item.interestScore}/100). A limited-time APR or accessory package can create urgency without a full price drop.`,
      "medium"
    );
  } else if (overpriced && hot) {
    addRecommendation(
      recs,
      "create_special_offer",
      `Strong interest despite above-market pricing. A targeted incentive (e.g. $0 down + first payment deferral) may convert finance-click shoppers who are stalling on payment.`,
      "medium"
    );
  }

  if ((hot || leadUp) && item.leadScoreTrend.changePct >= 5) {
    addRecommendation(
      recs,
      "highlight_in_email",
      `Lead score trend +${item.leadScoreTrend.changePct}% with ${formStarts} form starts in the window. Feature in the next inventory digest to capture returning shoppers.`,
      hot ? "high" : "medium"
    );
  } else if (warm && trafficUp) {
    addRecommendation(
      recs,
      "highlight_in_email",
      `Traffic trending +${item.trafficTrend.changePct}% — email is a low-cost way to push ${label} to nurture lists before shoppers compare elsewhere.`,
      "low"
    );
  }

  if (recs.length === 0) {
    addRecommendation(
      recs,
      "highlight_in_email",
      `Monitor ${label} — interest score ${item.interestScore}/100. Include in the weekly email rotation to maintain baseline visibility.`,
      "low"
    );
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recs
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, 3);
}

export function buildVehicleInsight(vehicle: VehicleView): InventoryInsightItem {
  const seed = INVENTORY_SEED[vehicle.id] ?? defaultSeed(vehicle.id);
  const price = vehicle.price ?? seed.marketPrice;
  const { position, vsMarketPct } = resolvePricePosition(price, seed.marketPrice);

  const trafficTrend = buildTrendMetric(vehicle.views, seed.trafficMomentumPct);
  const leadScoreTrend = buildTrendMetric(
    seed.baseLeadScore,
    seed.leadScoreMomentumPct
  );

  const interestScore = calculateInterestScore({
    views: vehicle.views,
    formStarts: vehicle.formStarts,
    avgLeadScore: seed.baseLeadScore,
    trafficMomentum: seed.trafficMomentumPct,
    leadMomentum: seed.leadScoreMomentumPct,
    daysInStock: seed.daysInStock,
  });

  const item: InventoryInsightItem = {
    id: vehicle.id,
    vin: vehicle.vin,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    trim: vehicle.trim,
    stockNumber: vehicle.stockNumber,
    price,
    daysInStock: seed.daysInStock,
    trafficTrend,
    leadScoreTrend,
    pricePosition: position,
    priceVsMarketPct: vsMarketPct,
    marketPrice: seed.marketPrice,
    interestScore,
    recommendations: [],
  };

  item.recommendations = buildRecommendations(item, vehicle.formStarts);

  return item;
}
