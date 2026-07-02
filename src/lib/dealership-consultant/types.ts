export type ConsultantCategory = "inventory" | "leads" | "marketing" | "sales";

export type ConsultantActionType =
  | "increase_budget"
  | "decrease_budget"
  | "feature_vehicle"
  | "payment_focused_ad"
  | "reprice_vehicle"
  | "pause_campaign"
  | "bdc_outreach"
  | "front_line_vehicle";

export type ConsultantPriority = "high" | "medium" | "low";

export type ConsultantHealth = "strong" | "mixed" | "needs_attention";

export interface ConsultantRecommendation {
  id: string;
  actionType: ConsultantActionType;
  title: string;
  category: ConsultantCategory;
  priority: ConsultantPriority;
  reasoning: string;
  expectedImpact: string;
  target?: string;
  confidence: number;
}

export interface AnalysisInsight {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
}

export interface ConsultantAnalysisSection {
  id: ConsultantCategory;
  title: string;
  summary: string;
  insights: AnalysisInsight[];
}

export interface DealershipConsultation {
  generatedAt: string;
  dealershipName: string;
  headline: string;
  overallHealth: ConsultantHealth;
  sections: ConsultantAnalysisSection[];
  recommendations: ConsultantRecommendation[];
}

export const ACTION_LABELS: Record<ConsultantActionType, string> = {
  increase_budget: "Increase Budget",
  decrease_budget: "Reduce Spend",
  feature_vehicle: "Feature Vehicle",
  payment_focused_ad: "Payment-Focused Ad",
  reprice_vehicle: "Adjust Pricing",
  pause_campaign: "Pause Campaign",
  bdc_outreach: "BDC Outreach",
  front_line_vehicle: "Move to Front Line",
};
