export const EVENT_TYPES = [
  "page_view",
  "vin_view",
  "finance_click",
  "trade_click",
  "payment_click",
  "form_start",
  "form_submit",
  "click_to_call",
  "return_visit",
  "inventory_search",
  "model_compare",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface TrackPayload {
  site_id: string;
  visitor_key: string;
  session_key: string;
  event_type: EventType;
  url?: string;
  referrer?: string;
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
  price?: number;
  metadata?: Record<string, unknown>;
}

export interface ResolvedSite {
  dealership_id: string;
  tracked_site_id: string | null;
  domain: string | null;
}
