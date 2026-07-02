import type { LeadScore } from "@/types";

export type LeadCrmStatus = "new" | "working" | "sold" | "lost";

export const LEAD_STATUS_LABELS: Record<LeadCrmStatus, string> = {
  new: "New",
  working: "Working",
  sold: "Sold",
  lost: "Lost",
};

export interface CrmLead {
  id: string;
  visitorId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadCrmStatus;
  source: string;
  vehicleInterest: string;
  salesperson: string;
  leadScore: LeadScore;
  score: number;
  createdAt: string;
  updatedAt: string;
  soldAt?: string;
  lostReason?: string;
  notes?: string;
}
