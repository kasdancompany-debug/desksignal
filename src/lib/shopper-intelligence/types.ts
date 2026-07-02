export type TrendPeriod = 7 | 30 | 90;

export interface VehicleEngagementMetrics {
  vdpViews: number;
  uniqueVisitors: number;
  returningVisitors: number;
  financeClicks: number;
  tradeClicks: number;
  formStarts: number;
  formSubmissions: number;
  avgLeadScore: number;
}

export interface VehicleTrendPoint {
  date: string;
  vdpViews: number;
  hotInventoryScore: number;
}

export interface VehicleIntelligence extends VehicleEngagementMetrics {
  id: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
  price?: number;
  hotInventoryScore: number;
  rank: number;
  momentumPct: number;
  trend: VehicleTrendPoint[];
}

export interface ShopperIntelligenceSummary {
  period: TrendPeriod;
  totalVehicles: number;
  avgHotScore: number;
  totalVdpViews: number;
  totalFormSubmissions: number;
  hotVehicles: number;
}

export interface ShopperIntelligenceDashboard {
  period: TrendPeriod;
  summary: ShopperIntelligenceSummary;
  vehicles: VehicleIntelligence[];
  mostWanted: VehicleIntelligence[];
  mostIgnored: VehicleIntelligence[];
  gainingMomentum: VehicleIntelligence[];
  losingMomentum: VehicleIntelligence[];
  fleetTrend: VehicleTrendPoint[];
}
