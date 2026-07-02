import type { LeadInsightContext } from "@/lib/insights/types";

/** Additional shopper profiles that qualify as lost opportunities */
export const lostOpportunityProfiles: Record<string, LeadInsightContext> = {
  vis_f3d8b5: {
    visitorId: "vis_f3d8b5",
    score: 71,
    tier: "hot",
    visitCount: 3,
    totalEngagementMinutes: 14,
    visitWindowHours: 48,
    firstSeenAt: "2026-06-14T09:00:00Z",
    lastSeenAt: "2026-06-15T12:58:00Z",
    vehiclesViewed: [
      { year: 2024, make: "Toyota", model: "Camry", trim: "SE", vin: "5YFB4MDE8RP123456", viewCount: 4 },
      { year: 2024, make: "Honda", model: "Accord", trim: "Sport", vin: "1HGBH41JXMN109186", viewCount: 1 },
    ],
    intentActions: [
      { eventType: "form_start", label: "Credit application", count: 1 },
      { eventType: "finance_click", label: "Finance page", count: 2 },
      { eventType: "payment_click", label: "Payment calculator", count: 1 },
      { eventType: "vin_view", label: "Vehicle detail views", count: 5 },
    ],
    device: "Mobile",
    location: "Pflugerville, TX",
    source: "Autotrader",
    formStarted: true,
    formSubmitted: false,
  },
  vis_i4j7k2: {
    visitorId: "vis_i4j7k2",
    score: 82,
    tier: "buy_now",
    visitCount: 4,
    totalEngagementMinutes: 22,
    visitWindowHours: 72,
    firstSeenAt: "2026-06-12T11:30:00Z",
    lastSeenAt: "2026-06-15T10:15:00Z",
    vehiclesViewed: [
      { year: 2023, make: "Ford", model: "F-150", trim: "XLT", vin: "1FTFW1E84NFA12345", viewCount: 5 },
      { year: 2023, make: "Ford", model: "F-150", trim: "Lariat", viewCount: 2 },
    ],
    intentActions: [
      { eventType: "form_start", label: "Finance application", count: 1 },
      { eventType: "finance_click", label: "Finance page", count: 3 },
      { eventType: "trade_click", label: "Trade-in valuation", count: 1 },
      { eventType: "vin_view", label: "Vehicle detail views", count: 7 },
      { eventType: "return_visit", label: "Return visits", count: 3 },
    ],
    device: "Desktop",
    location: "Round Rock, TX",
    source: "Google / CPC",
    formStarted: true,
    formSubmitted: false,
  },
};
