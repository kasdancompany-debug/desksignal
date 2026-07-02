export type MarketingChannel =
  | "google_ads"
  | "meta_ads"
  | "organic_search"
  | "direct_traffic"
  | "email_campaigns";

export const CHANNEL_LABELS: Record<MarketingChannel, string> = {
  google_ads: "Google Ads",
  meta_ads: "Meta Ads",
  organic_search: "Organic Search",
  direct_traffic: "Direct Traffic",
  email_campaigns: "Email Campaigns",
};

export interface ChannelMetrics {
  channel: MarketingChannel;
  label: string;
  visitors: number;
  vinViews: number;
  financeClicks: number;
  formStarts: number;
  formSubmits: number;
  avgLeadScore: number;
  spend: number;
  intentEvents: number;
  costPerIntent: number | null;
  performanceScore: number;
}

export interface CampaignMetrics {
  id: string;
  name: string;
  channel: MarketingChannel;
  channelLabel: string;
  visitors: number;
  vinViews: number;
  financeClicks: number;
  formStarts: number;
  formSubmits: number;
  avgLeadScore: number;
  spend: number;
  intentEvents: number;
  costPerIntent: number | null;
  performanceScore: number;
}

export interface AttributionTrendPoint {
  date: string;
  googleAds: number;
  metaAds: number;
  organic: number;
  direct: number;
  email: number;
}

export interface MarketingAttributionDashboard {
  periodDays: number;
  totalSpend: number;
  totalVisitors: number;
  totalIntentEvents: number;
  avgCostPerIntent: number | null;
  channels: ChannelMetrics[];
  bestCampaigns: CampaignMetrics[];
  worstCampaigns: CampaignMetrics[];
  trend: AttributionTrendPoint[];
  funnelByChannel: Array<{
    channel: string;
    visitors: number;
    vinViews: number;
    financeClicks: number;
    formStarts: number;
    formSubmits: number;
  }>;
}
