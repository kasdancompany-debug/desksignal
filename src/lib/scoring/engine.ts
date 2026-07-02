import type { EventType } from "@/lib/tracking/types";

export type LeadTier = "cold" | "warm" | "hot" | "buy_now";

export interface ScoringEvent {
  event_type: EventType;
  vin?: string | null;
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface ScoreFactor {
  key: string;
  label: string;
  points: number;
}

export interface ScoreResult {
  score: number;
  tier: LeadTier;
  factors: ScoreFactor[];
}

const RULES = {
  vehicleDetail: 10,
  repeatVin: 15,
  returnDifferentDay: 10,
  financePaymentClick: 20,
  tradeClick: 20,
  formStart: 25,
  formSubmit: 40,
  clickToCall: 15,
  threePlusVehicles: 10,
  fiveMinutesOnSite: 15,
} as const;

export function scoreToTier(score: number): LeadTier {
  if (score >= 75) return "buy_now";
  if (score >= 50) return "hot";
  if (score >= 25) return "warm";
  return "cold";
}

export function tierLabel(tier: LeadTier): string {
  const labels: Record<LeadTier, string> = {
    cold: "Cold",
    warm: "Warm",
    hot: "Hot",
    buy_now: "Buy Now",
  };
  return labels[tier];
}

export function computeLeadScore(events: ScoringEvent[]): ScoreResult {
  const factors: ScoreFactor[] = [];

  const vinViews = events.filter((e) => e.event_type === "vin_view");
  if (vinViews.length > 0) {
    factors.push({
      key: "vehicle_detail",
      label: "Vehicle detail page views",
      points: vinViews.length * RULES.vehicleDetail,
    });
  }

  const vinCounts = countByVin(events);
  const repeatVins = [...vinCounts.entries()].filter(([, count]) => count > 1);
  if (repeatVins.length > 0) {
    factors.push({
      key: "repeat_vin",
      label: "Repeat VIN views",
      points: repeatVins.length * RULES.repeatVin,
    });
  }

  if (hasReturnOnDifferentDay(events)) {
    factors.push({
      key: "return_day",
      label: "Returned on a different day",
      points: RULES.returnDifferentDay,
    });
  }

  const financeClicks = countEvents(events, "finance_click", "payment_click");
  if (financeClicks > 0) {
    factors.push({
      key: "finance_payment",
      label: "Finance / payment clicks",
      points: financeClicks * RULES.financePaymentClick,
    });
  }

  const tradeClicks = countEvents(events, "trade_click");
  if (tradeClicks > 0) {
    factors.push({
      key: "trade",
      label: "Trade-in clicks",
      points: tradeClicks * RULES.tradeClick,
    });
  }

  const formStarts = countEvents(events, "form_start");
  if (formStarts > 0) {
    factors.push({
      key: "form_start",
      label: "Form starts",
      points: formStarts * RULES.formStart,
    });
  }

  const formSubmits = countEvents(events, "form_submit");
  if (formSubmits > 0) {
    factors.push({
      key: "form_submit",
      label: "Form submissions",
      points: formSubmits * RULES.formSubmit,
    });
  }

  const callClicks = countEvents(events, "click_to_call");
  if (callClicks > 0) {
    factors.push({
      key: "click_to_call",
      label: "Click-to-call",
      points: callClicks * RULES.clickToCall,
    });
  }

  const uniqueVins = new Set(
    events.map((e) => e.vin).filter((v): v is string => Boolean(v))
  );
  if (uniqueVins.size >= 3) {
    factors.push({
      key: "three_vehicles",
      label: "Viewed 3+ vehicles",
      points: RULES.threePlusVehicles,
    });
  }

  const totalSeconds = totalTimeOnSite(events);
  if (totalSeconds >= 300) {
    factors.push({
      key: "time_on_site",
      label: "5+ minutes on site",
      points: RULES.fiveMinutesOnSite,
    });
  }

  const raw = factors.reduce((sum, f) => sum + f.points, 0);
  const score = Math.min(100, raw);

  return { score, tier: scoreToTier(score), factors };
}

function countByVin(events: ScoringEvent[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const event of events) {
    if (!event.vin) continue;
    if (event.event_type !== "vin_view" && event.event_type !== "page_view") {
      continue;
    }
    counts.set(event.vin, (counts.get(event.vin) ?? 0) + 1);
  }
  return counts;
}

function hasReturnOnDifferentDay(events: ScoringEvent[]): boolean {
  if (events.some((e) => e.event_type === "return_visit")) return true;

  const days = new Set(
    events.map((e) => e.created_at.slice(0, 10))
  );
  return days.size > 1;
}

function countEvents(events: ScoringEvent[], ...types: EventType[]): number {
  return events.filter((e) => types.includes(e.event_type)).length;
}

function totalTimeOnSite(events: ScoringEvent[]): number {
  return events.reduce((sum, event) => {
    const seconds = event.metadata?.time_on_page;
    return sum + (typeof seconds === "number" ? seconds : 0);
  }, 0);
}

export function crossedThreshold(
  previousScore: number,
  newScore: number,
  threshold: number
): boolean {
  return previousScore < threshold && newScore >= threshold;
}
