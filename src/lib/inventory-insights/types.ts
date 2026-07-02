export type TrendDirection = "up" | "down" | "flat";

export type PricePosition = "below_market" | "at_market" | "above_market";

export type InventoryRecommendationType =
  | "reduce_price"
  | "feature_in_ads"
  | "move_to_front_line"
  | "create_special_offer"
  | "highlight_in_email";

export const RECOMMENDATION_LABELS: Record<InventoryRecommendationType, string> = {
  reduce_price: "Reduce Price",
  feature_in_ads: "Feature in Ads",
  move_to_front_line: "Move to Front Line",
  create_special_offer: "Create Special Offer",
  highlight_in_email: "Highlight in Email Campaign",
};

export interface TrendMetric {
  direction: TrendDirection;
  changePct: number;
  series: number[];
}

export interface InventoryRecommendation {
  type: InventoryRecommendationType;
  label: string;
  reasoning: string;
  priority: "high" | "medium" | "low";
}

export interface InventoryInsightItem {
  id: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
  price?: number;
  daysInStock: number;
  trafficTrend: TrendMetric;
  leadScoreTrend: TrendMetric;
  pricePosition: PricePosition;
  priceVsMarketPct: number;
  marketPrice?: number;
  interestScore: number;
  recommendations: InventoryRecommendation[];
}

export interface InventoryInsightsDashboard {
  totalVehicles: number;
  avgDaysInStock: number;
  avgInterestScore: number;
  actionRequired: number;
  vehicles: InventoryInsightItem[];
}
