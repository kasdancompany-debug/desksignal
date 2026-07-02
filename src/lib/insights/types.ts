import type { LeadScore } from "@/types";
import type { EventType } from "@/lib/tracking/types";

export interface VehicleViewSummary {
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  viewCount: number;
}

export interface IntentAction {
  eventType: EventType;
  label: string;
  count: number;
}

export interface LeadInsightContext {
  visitorId: string;
  score: number;
  tier: LeadScore;
  visitCount: number;
  visitWindowHours: number;
  totalEngagementMinutes?: number;
  firstSeenAt: string;
  lastSeenAt: string;
  vehiclesViewed: VehicleViewSummary[];
  intentActions: IntentAction[];
  device?: string;
  location?: string;
  source?: string;
  formStarted: boolean;
  formSubmitted: boolean;
  vin?: string;
}

export interface LeadInsight {
  visitorId: string;
  vin?: string;
  summary: string;
  vehiclesViewed: string[];
  visitFrequency: string;
  highestIntentActions: string[];
  shoppingStage: string;
  recommendedAction: string;
  generatedAt: string;
  provider: string;
}

export interface InsightProvider {
  readonly name: string;
  generate(context: LeadInsightContext): Promise<LeadInsight>;
}

export interface GenerateInsightOptions {
  vin?: string;
  provider?: "mock" | "openai";
}
