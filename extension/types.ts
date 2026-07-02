export interface ExtensionSettings {
  apiKey: string;
  apiBaseUrl: string;
}

export interface ExtensionSessionSummary {
  visitorId: string;
  score: number;
  tier: string;
  tierLabel: string;
  lastActiveAt: string;
  pageViews: number;
  device: string;
  source: string;
  isReturnVisitor: boolean;
}

export interface ExtensionVinPayload {
  vin: string;
  vehicleId: string | null;
  vehicle: {
    year: number;
    make: string;
    model: string;
    trim: string;
    stockNumber: string;
    price?: number;
    url?: string;
  } | null;
  totalViews: number;
  hotShoppers: number;
  recentSessions: ExtensionSessionSummary[];
  topLeadScore: number;
  topLeadTier: string;
  topLeadTierLabel: string;
  marketingSource: string;
  recommendedFollowUp: string;
  followUpMessage: string;
  dashboardUrl: string;
  aiSummary?: string;
}

export interface PageContext {
  url: string;
  vin: string | null;
  vins: string[];
}

export type RuntimeMessage =
  | { type: "GET_PAGE_CONTEXT" }
  | { type: "PAGE_CONTEXT"; payload: PageContext }
  | { type: "VIN_DETECTED"; payload: { vin: string; url: string } };
