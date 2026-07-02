export interface LostOpportunityItem {
  id: string;
  visitorId: string;
  vehicleLabel: string;
  vehicleId?: string;
  vin?: string;
  stockNumber?: string;
  vehiclePrice?: number;
  intentScore: number;
  leadTier: string;
  dealProbability: number;
  estimatedGrossProfit: number;
  lostRevenueEstimate: number;
  visitCount: number;
  vehicleViewCount: number;
  lastSeenAt: string;
  source?: string;
  device?: string;
  location?: string;
  abandonmentSignals: string[];
  followUpRecommendations: string[];
}

export interface LostOpportunitySummary {
  totalOpportunities: number;
  totalLostRevenue: number;
  avgDealProbability: number;
  totalGrossAtRisk: number;
}

export interface LostOpportunityDashboard {
  summary: LostOpportunitySummary;
  opportunities: LostOpportunityItem[];
}
