import type { LeadScore } from "@/types";

export type CrmExportFormat = "csv" | "adf" | "webhook";

export interface CrmEventEntry {
  type: string;
  timestamp: string;
  description?: string;
}

export interface CrmLeadRecord {
  id: string;
  dealership: string;
  visitorId: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  vehicleOfInterest: string;
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  leadScore: number;
  leadTier: LeadScore;
  summary: string;
  sourceUrl?: string;
  utmSource?: string;
  utmCampaign?: string;
  eventsTimeline: CrmEventEntry[];
}

export interface CrmPushRequest {
  format: CrmExportFormat;
  webhookUrl?: string;
}

export interface CrmPushResult {
  format: CrmExportFormat;
  leadCount: number;
  success: boolean;
  message: string;
  content?: string;
  filename?: string;
  webhookStatus?: number;
}
