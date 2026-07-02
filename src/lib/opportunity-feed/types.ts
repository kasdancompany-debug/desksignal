import type { LeadScore } from "@/types";

export type IntentTemperature = "hot" | "warm" | "cooling_off";

export type SalesAction =
  | "call_customer"
  | "send_payment_options"
  | "send_trade_appraisal"
  | "invite_test_drive";

export const SALES_ACTION_LABELS: Record<SalesAction, string> = {
  call_customer: "Call customer",
  send_payment_options: "Send payment options",
  send_trade_appraisal: "Send trade appraisal",
  invite_test_drive: "Invite to test drive",
};

export interface Salesperson {
  id: string;
  name: string;
  initials: string;
}

export interface OpportunityFeedItem {
  visitorId: string;
  rank: number;
  leadScore: LeadScore;
  score: number;
  temperature: IntentTemperature;
  vehiclesViewed: string[];
  visitCount: number;
  lastVisitAt: string;
  sessionDurationMinutes: number;
  pagesViewed: number;
  recommendedActions: SalesAction[];
  salespersonId: string;
  salespersonName: string;
  device?: string;
  location?: string;
  source?: string;
}

export interface OpportunityFeedData {
  items: OpportunityFeedItem[];
  salespeople: Salesperson[];
}
