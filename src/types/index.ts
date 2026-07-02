import type { EventType } from "@/lib/tracking/types";

export type LeadScore = "cold" | "warm" | "hot" | "buy_now";

export type { EventType };

export interface VisitorSession {
  id: string;
  visitorId: string;
  startedAt: string;
  lastActiveAt: string;
  pageViews: number;
  vehiclesViewed: number;
  leadScore: LeadScore;
  score: number;
  isReturnVisitor: boolean;
  source: string;
  device: string;
  location: string;
}

export interface VehicleView {
  id: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
  views: number;
  uniqueVisitors: number;
  avgTimeOnPage: string;
  formStarts: number;
  clickToCalls: number;
  lastViewedAt: string;
  price?: number;
  lastUrl?: string;
}

export interface VehicleSessionActivity {
  id: string;
  visitorId: string;
  startedAt: string;
  lastActiveAt: string;
  pageViews: number;
  device: string;
  source: string;
  isReturnVisitor: boolean;
}

export interface VehicleVisitorLead {
  visitorId: string;
  score: number;
  leadScore: LeadScore;
  views: number;
  lastSeenAt: string;
  device: string;
  recommendedAction: string;
}

export interface VehicleDetail extends VehicleView {
  repeatVisitors: number;
  activeShoppers: number;
  hotVisitors: number;
  sessions: VehicleSessionActivity[];
  visitorLeads: VehicleVisitorLead[];
}

export interface LeadAlert {
  id: string;
  visitorId: string;
  type: EventType;
  title: string;
  description: string;
  vehicle?: string;
  score: number;
  leadScore: LeadScore;
  createdAt: string;
  acknowledged: boolean;
  priority?: "high" | "normal";
  threshold?: 50 | 75;
}

export interface DashboardStats {
  totalVisitors: number;
  activeSessions: number;
  vinViews: number;
  formStarts: number;
  clickToCalls: number;
  returnVisitors: number;
  hotLeads: number;
  buyNowLeads: number;
  avgLeadScore: number;
}

export interface ChartDataPoint {
  date: string;
  visitors: number;
  vinViews: number;
  formStarts: number;
}

export interface DealershipSettings {
  name: string;
  website: string;
  timezone: string;
  notificationEmail: string;
  hotLeadThreshold: number;
  warmLeadThreshold: number;
}

export type { LeadInsight } from "@/lib/insights/types";
