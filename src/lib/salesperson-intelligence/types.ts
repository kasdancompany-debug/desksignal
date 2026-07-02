export interface SalespersonMetrics {
  id: string;
  name: string;
  initials: string;
  leadsAssigned: number;
  avgResponseTimeMinutes: number;
  appointmentsSet: number;
  appointmentsShown: number;
  vehiclesSold: number;
  showRate: number;
  closingRate: number;
  performanceScore: number;
  rank: number;
}

export interface SalespersonSpotlight {
  id: string;
  name: string;
  initials: string;
  metricLabel: string;
  metricValue: string;
  detail: string;
}

export interface CoachingRecommendation {
  salespersonId: string;
  salespersonName: string;
  priority: "high" | "medium" | "low";
  title: string;
  reasoning: string;
  action: string;
}

export interface SalespersonIntelligenceDashboard {
  periodDays: number;
  teamTotals: {
    leadsAssigned: number;
    appointmentsSet: number;
    appointmentsShown: number;
    vehiclesSold: number;
    avgResponseTimeMinutes: number;
    teamClosingRate: number;
  };
  salespeople: SalespersonMetrics[];
  spotlights: {
    topPerformer: SalespersonSpotlight;
    fastestResponder: SalespersonSpotlight;
    highestClosingRate: SalespersonSpotlight;
  };
  coaching: CoachingRecommendation[];
}
