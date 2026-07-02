export interface MorningBriefingStats {
  visitors: number;
  vehicleDetailViews: number;
  hotShoppers: number;
  financeLeads: number;
  formStarts: number;
}

export interface MorningBriefingVehicle {
  label: string;
  vehicleId?: string;
  momentumPct?: number;
}

export interface MorningBriefingRecommendation {
  text: string;
  channel: string;
  vehicleLabel: string;
}

export interface MorningBriefing {
  /** ISO date for the reporting day (yesterday) */
  reportDate: string;
  recipientName: string;
  dealershipName: string;
  stats: MorningBriefingStats;
  topVehicle: MorningBriefingVehicle;
  coolingVehicle: MorningBriefingVehicle;
  recommendation: MorningBriefingRecommendation;
}
