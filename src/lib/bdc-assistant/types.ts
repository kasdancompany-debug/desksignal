import type { LeadScore } from "@/types";

export type BdcTone = "friendly" | "urgent" | "consultative";

export type BdcOutputType = "text" | "email" | "trade_in" | "appointment";

export const BDC_TONE_LABELS: Record<BdcTone, string> = {
  friendly: "Friendly",
  urgent: "Urgent",
  consultative: "Consultative",
};

export const BDC_OUTPUT_LABELS: Record<BdcOutputType, string> = {
  text: "Text message",
  email: "Email follow-up",
  trade_in: "Trade-in offer",
  appointment: "Appointment confirmation",
};

export interface BdcAssistantInput {
  vehicleLabel: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  price?: number;
  stockNumber?: string;
  leadScore: number;
  leadTier: LeadScore;
  source: string;
  previousInteractions: string;
  dealershipName?: string;
  salespersonName?: string;
}

export interface BdcMessageVariation {
  tone: BdcTone;
  content: string;
}

export interface BdcAssistantOutput {
  text: BdcMessageVariation[];
  email: BdcMessageVariation[];
  tradeIn: BdcMessageVariation[];
  appointment: BdcMessageVariation[];
  generatedAt: string;
  provider: string;
}
