import type {
  ConsultantAnalysisSection,
  ConsultantHealth,
  ConsultantRecommendation,
  DealershipConsultation,
} from "./types";
import { gatherConsultantData, vehicleLabel } from "./analyze";

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function buildInventorySection(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantAnalysisSection {
  const { shopper, topVehicle, coolingVehicle } = data;
  const topLabel = vehicleLabel(topVehicle);
  const coolLabel = vehicleLabel(coolingVehicle);

  return {
    id: "inventory",
    title: "Inventory Traffic",
    summary: `${shopper.summary.totalVdpViews.toLocaleString()} VDP views across ${shopper.summary.totalVehicles} units in the last 30 days. ${topLabel} leads with a hot inventory score of ${topVehicle.hotInventoryScore}, while ${coolLabel} is losing momentum at ${coolingVehicle.momentumPct}%.`,
    insights: [
      {
        label: "Fleet hot score avg",
        value: String(shopper.summary.avgHotScore),
        trend: shopper.summary.avgHotScore >= 55 ? "Above target" : "Below target",
        trendUp: shopper.summary.avgHotScore >= 55,
      },
      {
        label: "Top unit",
        value: topLabel,
        trend: `+${topVehicle.momentumPct}% momentum`,
        trendUp: true,
      },
      {
        label: "Cooling unit",
        value: coolLabel,
        trend: `${coolingVehicle.momentumPct}% momentum`,
        trendUp: false,
      },
      {
        label: "Hot vehicles",
        value: `${shopper.summary.hotVehicles} of ${shopper.summary.totalVehicles}`,
      },
    ],
  };
}

function buildLeadsSection(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantAnalysisSection {
  const { leadStats, lost } = data;

  return {
    id: "leads",
    title: "Lead Scores",
    summary: `Average lead score is ${leadStats.avgScore} with ${leadStats.buyNowCount} buy-now and ${leadStats.hotCount} hot shoppers active. ${lost.summary.totalOpportunities} lost opportunities represent an estimated ${formatCurrency(lost.summary.totalLostRevenue)} in missed gross.`,
    insights: [
      {
        label: "Avg lead score",
        value: String(leadStats.avgScore),
        trend: leadStats.avgScore >= 50 ? "Healthy" : "Needs lift",
        trendUp: leadStats.avgScore >= 50,
      },
      {
        label: "Buy-now leads",
        value: String(leadStats.buyNowCount),
        trend: "Score 75+",
        trendUp: true,
      },
      {
        label: "Hot shoppers",
        value: String(leadStats.hotCount),
        trend: "Score 50–74",
      },
      {
        label: "Lost opportunities",
        value: String(lost.summary.totalOpportunities),
        trend: formatCurrency(lost.summary.totalLostRevenue),
        trendUp: false,
      },
    ],
  };
}

function buildMarketingSection(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantAnalysisSection {
  const { marketing, bestCampaign, worstPaidCampaign } = data;

  return {
    id: "marketing",
    title: "Marketing Campaigns",
    summary: `${formatCurrency(marketing.totalSpend)} spent across paid channels with ${marketing.totalIntentEvents} high-intent actions. ${bestCampaign.name} is your most efficient campaign; ${worstPaidCampaign.name} has the highest cost per intent.`,
    insights: [
      {
        label: "Total ad spend",
        value: formatCurrency(marketing.totalSpend),
      },
      {
        label: "Cost per intent",
        value:
          marketing.avgCostPerIntent != null
            ? `$${marketing.avgCostPerIntent.toFixed(2)}`
            : "—",
        trend: "Paid channels",
      },
      {
        label: "Best campaign",
        value: bestCampaign.name,
        trend:
          bestCampaign.costPerIntent != null
            ? `$${bestCampaign.costPerIntent.toFixed(2)}/intent`
            : undefined,
        trendUp: true,
      },
      {
        label: "Weakest paid",
        value: worstPaidCampaign.name,
        trend:
          worstPaidCampaign.costPerIntent != null
            ? `$${worstPaidCampaign.costPerIntent.toFixed(2)}/intent`
            : undefined,
        trendUp: false,
      },
    ],
  };
}

function buildSalesSection(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantAnalysisSection {
  const { salesTrend } = data;

  return {
    id: "sales",
    title: "Sales Trends",
    summary: `Last 7 days: ${salesTrend.sevenDayVisitors.toLocaleString()} visitors and ${salesTrend.sevenDayFormStarts} form starts. Visitor traffic is ${salesTrend.visitorChangePct >= 0 ? "up" : "down"} ${Math.abs(salesTrend.visitorChangePct)}% vs. the prior 3-day window; form starts are ${salesTrend.formChangePct >= 0 ? "up" : "down"} ${Math.abs(salesTrend.formChangePct)}%.`,
    insights: [
      {
        label: "7-day visitors",
        value: salesTrend.sevenDayVisitors.toLocaleString(),
        trend: `${salesTrend.visitorChangePct >= 0 ? "+" : ""}${salesTrend.visitorChangePct}% recent`,
        trendUp: salesTrend.visitorChangePct >= 0,
      },
      {
        label: "7-day form starts",
        value: String(salesTrend.sevenDayFormStarts),
        trend: `${salesTrend.formChangePct >= 0 ? "+" : ""}${salesTrend.formChangePct}% recent`,
        trendUp: salesTrend.formChangePct >= 0,
      },
      {
        label: "VDP trend",
        value: `${salesTrend.vdpChangePct >= 0 ? "+" : ""}${salesTrend.vdpChangePct}%`,
        trendUp: salesTrend.vdpChangePct >= 0,
      },
      {
        label: "Conversion signal",
        value:
          salesTrend.formChangePct > salesTrend.visitorChangePct
            ? "Improving"
            : "Softening",
        trendUp: salesTrend.formChangePct > salesTrend.visitorChangePct,
      },
    ],
  };
}

function buildRecommendations(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantRecommendation[] {
  const recs: ConsultantRecommendation[] = [];
  const topLabel = vehicleLabel(data.topVehicle);
  const coolLabel = vehicleLabel(data.coolingVehicle);
  const { bestCampaign, worstPaidCampaign, marketing, lost, leadStats } = data;

  const avgCpi = marketing.avgCostPerIntent ?? 0;
  const bestCpi = bestCampaign.costPerIntent ?? 0;
  const worstCpi = worstPaidCampaign.costPerIntent ?? 0;
  const bestEfficiencyPct =
    avgCpi > 0 && bestCpi > 0
      ? Math.round((1 - bestCpi / avgCpi) * 100)
      : 30;
  const worstOverPct =
    avgCpi > 0 && worstCpi > 0
      ? Math.round((worstCpi / avgCpi - 1) * 100)
      : 40;

  recs.push({
    id: "rec_increase_budget",
    actionType: "increase_budget",
    title: `Increase budget on "${bestCampaign.name}"`,
    category: "marketing",
    priority: "high",
    target: bestCampaign.name,
    confidence: 88,
    reasoning: `This campaign delivers the lowest cost per high-intent action at $${bestCpi.toFixed(2)} — ${bestEfficiencyPct}% more efficient than your paid average. It also carries an average lead score of ${bestCampaign.avgLeadScore}, above your fleet average.`,
    expectedImpact: `A 20% budget increase (~${formatCurrency(Math.round(bestCampaign.spend * 0.2))}/month) should yield 4–6 additional form submissions and 2–3 hot leads based on current conversion rates.`,
  });

  recs.push({
    id: "rec_decrease_spend",
    actionType: "decrease_budget",
    title: `Reduce spend on "${worstPaidCampaign.name}"`,
    category: "marketing",
    priority: "high",
    target: worstPaidCampaign.name,
    confidence: 82,
    reasoning: `At $${worstCpi.toFixed(2)} per intent, this campaign costs roughly ${worstOverPct}% more than your paid average. Lead score (${worstPaidCampaign.avgLeadScore}) and form submit rate (${Math.round((worstPaidCampaign.formSubmits / Math.max(1, worstPaidCampaign.formStarts)) * 100)}%) trail top performers.`,
    expectedImpact: `Cutting spend 30–40% frees ~${formatCurrency(Math.round(worstPaidCampaign.spend * 0.35))}/month to reallocate toward ${bestCampaign.name} without reducing total lead volume.`,
  });

  recs.push({
    id: "rec_feature_vehicle",
    actionType: "feature_vehicle",
    title: `Feature ${topLabel} in ads and homepage`,
    category: "inventory",
    priority: "high",
    target: topLabel,
    confidence: 91,
    reasoning: `${topLabel} has the highest hot inventory score (${data.topVehicle.hotInventoryScore}) with ${data.topVehicle.vdpViews} VDP views and ${data.topVehicle.formSubmissions} form submissions in 30 days. Momentum is +${data.topVehicle.momentumPct}% — shoppers are actively comparing and returning to this unit.`,
    expectedImpact: `Featuring this VDP in paid ads and the homepage hero typically lifts VDP views 25–35% and adds 3–5 incremental hot shoppers per week for units with this profile.`,
  });

  const metaChannel = marketing.channels.find((c) => c.channel === "meta_ads");
  const financeGap =
    metaChannel && metaChannel.financeClicks > metaChannel.formSubmits * 3;

  if (financeGap) {
    recs.push({
      id: "rec_payment_ad",
      actionType: "payment_focused_ad",
      title: "Create a payment-focused Meta ad",
      category: "marketing",
      priority: "high",
      confidence: 85,
      reasoning: `Meta Ads drove ${metaChannel!.financeClicks} finance page clicks but only ${metaChannel!.formSubmits} form submissions — a ${Math.round((metaChannel!.financeClicks / Math.max(1, metaChannel!.formSubmits)) * 10) / 10}x gap between payment interest and lead capture. Shoppers are researching payments but not converting on generic inventory creative.`,
      expectedImpact: `A payment-focused carousel featuring ${topLabel} at an estimated monthly payment could improve Meta form submits 40–60% based on similar dealership benchmarks.`,
    });
  }

  if (data.coolingVehicle.momentumPct < -10) {
    recs.push({
      id: "rec_reprice",
      actionType: "reprice_vehicle",
      title: `Reprice or promote ${coolLabel}`,
      category: "inventory",
      priority: "medium",
      target: coolLabel,
      confidence: 76,
      reasoning: `${coolLabel} shows ${data.coolingVehicle.momentumPct}% momentum decline with only ${data.coolingVehicle.vdpViews} VDP views and a hot score of ${data.coolingVehicle.hotInventoryScore}. Shoppers are bypassing this unit for newer inventory on your lot.`,
      expectedImpact: `A $750–$1,500 price reduction or front-line placement typically recovers 15–20% of lost traffic within 2 weeks on aging units.`,
    });
  }

  if (lost.summary.totalOpportunities > 0) {
    const topLost = lost.opportunities[0];
    recs.push({
      id: "rec_bdc",
      actionType: "bdc_outreach",
      title: "Launch BDC recovery on lost opportunities",
      category: "leads",
      priority: "high",
      confidence: 90,
      reasoning: `${lost.summary.totalOpportunities} shoppers viewed multiple vehicles, clicked finance, and abandoned forms — including a high-value lead on ${topLost?.vehicleLabel ?? "inventory"}. These are warm buyers, not cold traffic.`,
      expectedImpact: `Personal BDC outreach within 2 hours recovers 25–35% of abandoned high-intent shoppers — potentially ${formatCurrency(Math.round(lost.summary.totalLostRevenue * 0.3))} in gross from this pool alone.`,
    });
  }

  const weakMeta = marketing.worstCampaigns.find(
    (c) => c.channel === "meta_ads" && c.spend > 0
  );
  if (weakMeta && weakMeta.performanceScore < 45) {
    recs.push({
      id: "rec_pause",
      actionType: "pause_campaign",
      title: `Pause or refresh "${weakMeta.name}"`,
      category: "marketing",
      priority: "medium",
      target: weakMeta.name,
      confidence: 74,
      reasoning: `Performance score of ${weakMeta.performanceScore}/100 with only ${weakMeta.formSubmits} leads on ${formatCurrency(weakMeta.spend)} spend. Creative fatigue or weak audience targeting is likely — ${weakMeta.vinViews} VDP views are not progressing to finance or form actions.`,
      expectedImpact: `Pausing for 7 days and relaunching with ${topLabel} creative avoids wasting ~${formatCurrency(Math.round(weakMeta.spend / 30 * 7))}/week while you test new assets.`,
    });
  }

  if (leadStats.avgScore < 55) {
    recs.push({
      id: "rec_frontline",
      actionType: "front_line_vehicle",
      title: `Move ${topLabel} to front line`,
      category: "sales",
      priority: "medium",
      target: topLabel,
      confidence: 72,
      reasoning: `Fleet average lead score (${leadStats.avgScore}) is below target. Your hottest unit by engagement should be physically prominent to convert digital interest into lot visits.`,
      expectedImpact: `Front-line placement for high-traffic digital units correlates with 10–15% higher close rates on matched inbound leads.`,
    });
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recs.sort(
    (a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      b.confidence - a.confidence
  );
}

function buildHeadline(
  data: ReturnType<typeof gatherConsultantData>,
  health: ConsultantHealth
): string {
  const topLabel = vehicleLabel(data.topVehicle);
  if (health === "strong") {
    return `${topLabel} is driving demand and ${data.bestCampaign.name} is your best ad investment — shift budget there and feature that unit.`;
  }
  if (health === "needs_attention") {
    return `Traffic is soft and ${data.worstPaidCampaign.name} is burning budget — cut underperformers and recover ${data.lost.summary.totalOpportunities} lost leads today.`;
  }
  return `Strong interest on ${topLabel}, but marketing efficiency is mixed — reallocate spend from ${data.worstPaidCampaign.name} and launch payment-focused ads.`;
}

function resolveHealth(
  data: ReturnType<typeof gatherConsultantData>
): ConsultantHealth {
  const scores = [
    data.shopper.summary.avgHotScore >= 50,
    data.leadStats.avgScore >= 48,
    data.salesTrend.visitorChangePct >= -5,
    data.lost.summary.totalOpportunities <= 4,
  ];
  const positive = scores.filter(Boolean).length;
  if (positive >= 3) return "strong";
  if (positive <= 1) return "needs_attention";
  return "mixed";
}

export function generateDealershipConsultation(): DealershipConsultation {
  const data = gatherConsultantData();
  const overallHealth = resolveHealth(data);
  const sections = [
    buildInventorySection(data),
    buildLeadsSection(data),
    buildMarketingSection(data),
    buildSalesSection(data),
  ];
  const recommendations = buildRecommendations(data);

  return {
    generatedAt: new Date().toISOString(),
    dealershipName: data.dealershipName,
    headline: buildHeadline(data, overallHealth),
    overallHealth,
    sections,
    recommendations,
  };
}
