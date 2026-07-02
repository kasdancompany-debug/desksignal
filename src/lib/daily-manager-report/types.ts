export type ReportSectionId =
  | "executive_summary"
  | "traffic"
  | "inventory_interest"
  | "lead_quality"
  | "lost_opportunities"
  | "marketing_performance";

export interface ReportSection {
  id: ReportSectionId;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface DailyManagerReportMetrics {
  visitors: number;
  visitorsChangePct: number;
  vehicleDetailViews: number;
  vdpChangePct: number;
  hotShoppers: number;
  buyNowLeads: number;
  warmLeads: number;
  financeLeads: number;
  formStarts: number;
  formSubmits: number;
  avgLeadScore: number;
  returnVisitorPct: number;
  topVehicle: string;
  topVehicleVdpViews: number;
  coolingVehicle: string;
  coolingVehicleMomentumPct: number;
  lostOpportunityCount: number;
  lostRevenueEstimate: number;
  topLostVehicle: string;
  bestChannel: string;
  bestChannelCostPerIntent: number | null;
  weakestChannel: string;
  paidSpendDaily: number;
  paidLeadsDaily: number;
}

export interface DailyManagerReport {
  reportDate: string;
  generatedAt: string;
  dealershipName: string;
  recipientName: string;
  headline: string;
  metrics: DailyManagerReportMetrics;
  sections: ReportSection[];
  priorityActions: string[];
}
