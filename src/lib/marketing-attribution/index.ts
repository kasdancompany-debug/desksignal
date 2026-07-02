import type {
  AttributionTrendPoint,
  CampaignMetrics,
  ChannelMetrics,
  MarketingAttributionDashboard,
  MarketingChannel,
} from "./types";
import { CHANNEL_LABELS } from "./types";

interface RawChannelData {
  channel: MarketingChannel;
  visitors: number;
  vinViews: number;
  financeClicks: number;
  formStarts: number;
  formSubmits: number;
  avgLeadScore: number;
  spend: number;
}

interface RawCampaignData extends RawChannelData {
  id: string;
  name: string;
}

const CHANNEL_DATA: RawChannelData[] = [
  {
    channel: "google_ads",
    visitors: 842,
    vinViews: 612,
    financeClicks: 148,
    formStarts: 64,
    formSubmits: 28,
    avgLeadScore: 54,
    spend: 12400,
  },
  {
    channel: "meta_ads",
    visitors: 624,
    vinViews: 398,
    financeClicks: 72,
    formStarts: 38,
    formSubmits: 14,
    avgLeadScore: 46,
    spend: 8600,
  },
  {
    channel: "organic_search",
    visitors: 1186,
    vinViews: 894,
    financeClicks: 186,
    formStarts: 82,
    formSubmits: 41,
    avgLeadScore: 58,
    spend: 0,
  },
  {
    channel: "direct_traffic",
    visitors: 412,
    vinViews: 318,
    financeClicks: 54,
    formStarts: 28,
    formSubmits: 16,
    avgLeadScore: 52,
    spend: 0,
  },
  {
    channel: "email_campaigns",
    visitors: 286,
    vinViews: 224,
    financeClicks: 68,
    formStarts: 44,
    formSubmits: 22,
    avgLeadScore: 61,
    spend: 1200,
  },
];

const CAMPAIGN_DATA: RawCampaignData[] = [
  {
    id: "camp_g_001",
    channel: "google_ads",
    name: "Inventory Search — Trucks",
    visitors: 312,
    vinViews: 248,
    financeClicks: 62,
    formStarts: 28,
    formSubmits: 14,
    avgLeadScore: 58,
    spend: 4800,
  },
  {
    id: "camp_g_002",
    channel: "google_ads",
    name: "Brand — Lone Star Motors",
    visitors: 268,
    vinViews: 186,
    financeClicks: 48,
    formStarts: 18,
    formSubmits: 8,
    avgLeadScore: 52,
    spend: 3200,
  },
  {
    id: "camp_g_003",
    channel: "google_ads",
    name: "Used SUVs — Remarketing",
    visitors: 262,
    vinViews: 178,
    financeClicks: 38,
    formStarts: 18,
    formSubmits: 6,
    avgLeadScore: 51,
    spend: 4400,
  },
  {
    id: "camp_m_001",
    channel: "meta_ads",
    name: "Spring Sale — Carousel",
    visitors: 284,
    vinViews: 186,
    financeClicks: 34,
    formStarts: 18,
    formSubmits: 8,
    avgLeadScore: 48,
    spend: 4200,
  },
  {
    id: "camp_m_002",
    channel: "meta_ads",
    name: "Lead Gen — Finance Offers",
    visitors: 198,
    vinViews: 112,
    financeClicks: 22,
    formStarts: 12,
    formSubmits: 4,
    avgLeadScore: 42,
    spend: 2800,
  },
  {
    id: "camp_m_003",
    channel: "meta_ads",
    name: "Video — CPO Inventory",
    visitors: 142,
    vinViews: 100,
    financeClicks: 16,
    formStarts: 8,
    formSubmits: 2,
    avgLeadScore: 44,
    spend: 1600,
  },
  {
    id: "camp_o_001",
    channel: "organic_search",
    name: "Non-brand SEO",
    visitors: 724,
    vinViews: 562,
    financeClicks: 118,
    formStarts: 52,
    formSubmits: 28,
    avgLeadScore: 59,
    spend: 0,
  },
  {
    id: "camp_o_002",
    channel: "organic_search",
    name: "Brand SEO",
    visitors: 462,
    vinViews: 332,
    financeClicks: 68,
    formStarts: 30,
    formSubmits: 13,
    avgLeadScore: 56,
    spend: 0,
  },
  {
    id: "camp_d_001",
    channel: "direct_traffic",
    name: "Direct / Bookmarked",
    visitors: 412,
    vinViews: 318,
    financeClicks: 54,
    formStarts: 28,
    formSubmits: 16,
    avgLeadScore: 52,
    spend: 0,
  },
  {
    id: "camp_e_001",
    channel: "email_campaigns",
    name: "June Inventory Digest",
    visitors: 168,
    vinViews: 142,
    financeClicks: 42,
    formStarts: 28,
    formSubmits: 14,
    avgLeadScore: 64,
    spend: 600,
  },
  {
    id: "camp_e_002",
    channel: "email_campaigns",
    name: "Service-to-Sales Nurture",
    visitors: 118,
    vinViews: 82,
    financeClicks: 26,
    formStarts: 16,
    formSubmits: 8,
    avgLeadScore: 57,
    spend: 600,
  },
];

function intentEvents(data: RawChannelData): number {
  return data.financeClicks + data.formStarts + data.formSubmits;
}

function costPerIntent(spend: number, intents: number): number | null {
  if (spend <= 0) return null;
  if (intents <= 0) return null;
  return Math.round((spend / intents) * 100) / 100;
}

function performanceScore(data: RawChannelData): number {
  const intents = intentEvents(data);
  const conversionRate = data.visitors > 0 ? data.formSubmits / data.visitors : 0;
  const intentRate = data.visitors > 0 ? intents / data.visitors : 0;

  let score =
    data.avgLeadScore * 0.35 +
    intentRate * 100 * 0.3 +
    conversionRate * 100 * 0.25 +
    (data.vinViews / Math.max(data.visitors, 1)) * 20 * 0.1;

  if (data.spend > 0) {
    const cpi = costPerIntent(data.spend, intents);
    if (cpi != null) {
      const efficiency = Math.max(0, 120 - cpi);
      score += efficiency * 0.15;
    }
  } else {
    score += 12;
  }

  return Math.round(Math.min(100, score));
}

function enrichChannel(data: RawChannelData): ChannelMetrics {
  const intents = intentEvents(data);
  return {
    channel: data.channel,
    label: CHANNEL_LABELS[data.channel],
    visitors: data.visitors,
    vinViews: data.vinViews,
    financeClicks: data.financeClicks,
    formStarts: data.formStarts,
    formSubmits: data.formSubmits,
    avgLeadScore: data.avgLeadScore,
    spend: data.spend,
    intentEvents: intents,
    costPerIntent: costPerIntent(data.spend, intents),
    performanceScore: performanceScore(data),
  };
}

function enrichCampaign(data: RawCampaignData): CampaignMetrics {
  const intents = intentEvents(data);
  return {
    id: data.id,
    name: data.name,
    channel: data.channel,
    channelLabel: CHANNEL_LABELS[data.channel],
    visitors: data.visitors,
    vinViews: data.vinViews,
    financeClicks: data.financeClicks,
    formStarts: data.formStarts,
    formSubmits: data.formSubmits,
    avgLeadScore: data.avgLeadScore,
    spend: data.spend,
    intentEvents: intents,
    costPerIntent: costPerIntent(data.spend, intents),
    performanceScore: performanceScore(data),
  };
}

function buildTrend(): AttributionTrendPoint[] {
  const days = 30;
  const points: AttributionTrendPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const label = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const wave = 0.85 + 0.15 * Math.sin(i * 0.45);
    const weekend = [0, 6].includes(date.getDay()) ? 0.82 : 1;

    points.push({
      date: label,
      googleAds: Math.round((842 / 30) * wave * weekend * (0.9 + (i % 5) * 0.04)),
      metaAds: Math.round((624 / 30) * wave * weekend * (0.88 + (i % 4) * 0.05)),
      organic: Math.round((1186 / 30) * wave * (0.95 + (i % 3) * 0.03)),
      direct: Math.round((412 / 30) * wave * weekend),
      email: Math.round((286 / 30) * (i % 7 === 0 ? 2.2 : 0.85)),
    });
  }

  return points;
}

export function getMarketingAttribution(
  periodDays = 30
): MarketingAttributionDashboard {
  const channels = CHANNEL_DATA.map(enrichChannel).sort(
    (a, b) => b.performanceScore - a.performanceScore
  );

  const campaigns = CAMPAIGN_DATA.map(enrichCampaign).sort(
    (a, b) => b.performanceScore - a.performanceScore
  );

  const totalSpend = channels.reduce((s, c) => s + c.spend, 0);
  const totalVisitors = channels.reduce((s, c) => s + c.visitors, 0);
  const totalIntentEvents = channels.reduce((s, c) => s + c.intentEvents, 0);
  const paidIntents = channels
    .filter((c) => c.spend > 0)
    .reduce((s, c) => s + c.intentEvents, 0);
  const paidSpend = channels
    .filter((c) => c.spend > 0)
    .reduce((s, c) => s + c.spend, 0);

  return {
    periodDays,
    totalSpend,
    totalVisitors,
    totalIntentEvents,
    avgCostPerIntent: costPerIntent(paidSpend, paidIntents),
    channels,
    bestCampaigns: campaigns.slice(0, 4),
    worstCampaigns: [...campaigns].sort((a, b) => a.performanceScore - b.performanceScore).slice(0, 4),
    trend: buildTrend(),
    funnelByChannel: channels.map((c) => ({
      channel: c.label,
      visitors: c.visitors,
      vinViews: c.vinViews,
      financeClicks: c.financeClicks,
      formStarts: c.formStarts,
      formSubmits: c.formSubmits,
    })),
  };
}
