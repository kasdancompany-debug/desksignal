import type { DailyManagerReportMetrics, ReportSection } from "./types";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function trendPhrase(pct: number, metric: string): string {
  if (pct > 5) return `${metric} was up ${pct}% compared to your recent daily average — a good sign.`;
  if (pct < -5) return `${metric} dipped ${Math.abs(pct)}% from your recent daily average — worth watching.`;
  return `${metric} held steady compared to your recent daily average.`;
}

function costPerLeadPhrase(cost: number | null): string {
  if (cost == null) return "no paid spend";
  return `about ${formatCurrency(cost)} per high-intent action`;
}

export function buildHeadline(m: DailyManagerReportMetrics): string {
  const parts: string[] = [];

  if (m.visitorsChangePct > 5) parts.push("traffic is up");
  else if (m.visitorsChangePct < -5) parts.push("traffic is soft");
  else parts.push("traffic is steady");

  parts.push(`${m.topVehicle} is drawing attention`);

  if (m.lostOpportunityCount > 0) {
    parts.push("some hot leads slipped away");
  }

  return parts.join(", ").replace(/^./, (c) => c.toUpperCase()) + ".";
}

export function buildReportSections(m: DailyManagerReportMetrics): ReportSection[] {
  const executiveSummary: ReportSection = {
    id: "executive_summary",
    title: "Executive Summary",
    paragraphs: [
      `Yesterday your website had ${m.visitors} visitors and ${m.vehicleDetailViews} vehicle detail page views. ${trendPhrase(m.visitorsChangePct, "Traffic")} ${trendPhrase(m.vdpChangePct, "Inventory browsing")}`,
      `You currently have ${m.hotShoppers} hot shoppers on the lot digitally — people showing real buying signals. The ${m.topVehicle} is your standout unit; the ${m.coolingVehicle} is losing momentum and may need pricing or merchandising attention.`,
      m.lostOpportunityCount > 0
        ? `The concern: ${m.lostOpportunityCount} high-intent shoppers left without submitting a form yesterday. SignalDesk estimates roughly ${formatCurrency(m.lostRevenueEstimate)} in gross profit walked out the door. That is recoverable with fast follow-up today.`
        : `No major abandoned forms were flagged yesterday, but continue monitoring shoppers who hit finance pages without converting.`,
      `On marketing, ${m.bestChannel} delivered the best return yesterday. ${m.weakestChannel} is bringing traffic but struggling to convert — your team should review creative and landing pages before increasing spend there.`,
    ],
  };

  const traffic: ReportSection = {
    id: "traffic",
    title: "Traffic",
    paragraphs: [
      `${m.visitors} people visited your site yesterday. That breaks down to roughly ${Math.round(m.visitors / 16)} visitors per hour during business hours — typical for a mid-size store on a weekday.`,
      `${m.returnVisitorPct}% of yesterday's sessions were return visitors. These are not tire-kickers browsing once; they came back because something on your lot caught their eye.`,
    ],
    bullets: [
      `${m.visitors} total visitors (${m.visitorsChangePct >= 0 ? "+" : ""}${m.visitorsChangePct}% vs. recent average)`,
      `${m.returnVisitorPct}% return visitors — strong re-engagement`,
      `Peak activity aligned with lunch and early evening browsing windows`,
    ],
  };

  const inventoryInterest: ReportSection = {
    id: "inventory_interest",
    title: "Inventory Interest",
    paragraphs: [
      `Shoppers viewed ${m.vehicleDetailViews} vehicle detail pages yesterday. The ${m.topVehicle} led the pack with ${m.topVehicleVdpViews} views in the last 7 days — clear proof that unit has market appeal.`,
      `On the other side, the ${m.coolingVehicle} is cooling off (${m.coolingVehicleMomentumPct}% momentum decline). Fewer repeat views and weaker finance engagement suggest shoppers are comparing it unfavorably against newer inventory or competitors.`,
      `If the ${m.coolingVehicle} has been on the lot more than 45 days, consider a price adjustment, front-line placement, or featuring it in a targeted ad before it becomes a wholesale candidate.`,
    ],
    bullets: [
      `Top performer: ${m.topVehicle}`,
      `Needs attention: ${m.coolingVehicle} (${m.coolingVehicleMomentumPct}% momentum)`,
      `${m.vehicleDetailViews} VDP views yesterday`,
    ],
  };

  const leadQuality: ReportSection = {
    id: "lead_quality",
    title: "Lead Quality",
    paragraphs: [
      `Your average lead score yesterday was ${m.avgLeadScore} out of 100. You had ${m.buyNowLeads} buy-now leads (score 75+), ${m.hotShoppers} hot shoppers (50–74), and ${m.warmLeads} warm prospects still researching.`,
      `${m.financeLeads} shoppers clicked through to your finance page — one of the strongest intent signals short of a form submission. ${m.formStarts} started a contact or credit form; only ${m.formSubmits} completed it.`,
      m.formStarts > m.formSubmits
        ? `That gap between form starts and completions is where your BDC wins or loses deals. A quick text within 5 minutes of a form start dramatically improves close rates.`
        : `Form completion rates look healthy. Focus on speed-to-lead for the hot shoppers who have not raised their hand yet.`,
    ],
    bullets: [
      `${m.buyNowLeads} buy-now leads · ${m.hotShoppers} hot · ${m.warmLeads} warm`,
      `${m.financeLeads} finance page visits`,
      `${m.formStarts} form starts → ${m.formSubmits} submitted`,
      `Average lead score: ${m.avgLeadScore}`,
    ],
  };

  const lostOpportunities: ReportSection = {
    id: "lost_opportunities",
    title: "Lost Opportunities",
    paragraphs: [
      m.lostOpportunityCount > 0
        ? `SignalDesk flagged ${m.lostOpportunityCount} lost opportunities yesterday — shoppers who viewed multiple vehicles, clicked finance, and either started or nearly started a form without finishing.`
        : `No critical lost opportunities were flagged yesterday.`,
      m.lostOpportunityCount > 0
        ? `The highest-value miss involved a shopper heavily researching the ${m.topLostVehicle}. They visited multiple times, spent meaningful time on payment tools, and left without submitting. Estimated lost gross: ${formatCurrency(m.lostRevenueEstimate)}.`
        : `Continue monitoring shoppers with finance clicks and abandoned forms — they often convert with a single outbound call.`,
      `These are not cold leads. They are warm buyers who got distracted, hit a friction point, or wanted to think overnight. A personal follow-up today — not a generic auto-email — is the right move.`,
    ],
    bullets:
      m.lostOpportunityCount > 0
        ? [
            `${m.lostOpportunityCount} high-intent shoppers did not convert`,
            `Estimated lost gross: ${formatCurrency(m.lostRevenueEstimate)}`,
            `Top missed unit: ${m.topLostVehicle}`,
            `Recommended: BDC outreach within 2 hours`,
          ]
        : [
            "No critical abandonments flagged",
            "Monitor finance clicks without form submits",
          ],
  };

  const marketingPerformance: ReportSection = {
    id: "marketing_performance",
    title: "Marketing Performance",
    paragraphs: [
      `You spent roughly ${formatCurrency(m.paidSpendDaily)} on paid media yesterday and generated ${m.paidLeadsDaily} submitted leads from paid channels.`,
      `${m.bestChannel} was your most efficient channel at ${costPerLeadPhrase(m.bestChannelCostPerIntent)}. Organic search continues to deliver high-intent traffic at zero marginal cost — protect your SEO and Google Business Profile.`,
      `${m.weakestChannel} underperformed on conversion. Traffic is arriving, but shoppers are not moving deep into the funnel. Before increasing budget, test new ad creative featuring your ${m.topVehicle} and send traffic directly to that VDP instead of the homepage.`,
    ],
    bullets: [
      `Best channel: ${m.bestChannel}`,
      `Weakest channel: ${m.weakestChannel}`,
      `Paid spend yesterday: ~${formatCurrency(m.paidSpendDaily)}`,
      `Paid leads submitted: ${m.paidLeadsDaily}`,
    ],
  };

  return [
    executiveSummary,
    traffic,
    inventoryInterest,
    leadQuality,
    lostOpportunities,
    marketingPerformance,
  ];
}

export function buildPriorityActions(m: DailyManagerReportMetrics): string[] {
  const actions: string[] = [];

  if (m.lostOpportunityCount > 0) {
    actions.push(
      `Have BDC call the ${m.lostOpportunityCount} lost-opportunity shoppers from yesterday — start with the ${m.topLostVehicle} lead.`
    );
  }

  actions.push(
    `Feature the ${m.topVehicle} in today's Facebook and Google campaigns — it has proven shopper interest.`
  );

  if (m.coolingVehicleMomentumPct < -10) {
    actions.push(
      `Review pricing and photos on the ${m.coolingVehicle}. Consider a $500–$1,000 adjustment or front-line move.`
    );
  }

  if (m.formStarts > m.formSubmits) {
    actions.push(
      `Follow up on ${m.formStarts - m.formSubmits} incomplete form${m.formStarts - m.formSubmits === 1 ? "" : "s"} — these shoppers started but did not finish.`
    );
  }

  actions.push(
    `Audit ${m.weakestChannel} ads this week. Pause underperforming creatives before the weekend traffic spike.`
  );

  return actions.slice(0, 5);
}
