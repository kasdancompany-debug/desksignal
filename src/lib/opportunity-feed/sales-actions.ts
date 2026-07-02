import type { LeadScore } from "@/types";
import type { EventType } from "@/lib/tracking/types";
import type { LeadInsightContext } from "@/lib/insights/types";
import type { SalesAction, IntentTemperature } from "./types";

export function temperatureFromScore(
  leadScore: LeadScore,
  score: number,
  lastVisitAt: string
): IntentTemperature {
  const hoursSinceVisit =
    (Date.now() - new Date(lastVisitAt).getTime()) / (1000 * 60 * 60);

  if (leadScore === "cold" || score < 25) {
    return "cooling_off";
  }

  if (leadScore === "warm" || (score >= 25 && score < 50)) {
    if (hoursSinceVisit > 6) return "cooling_off";
    return "warm";
  }

  if (hoursSinceVisit > 12 && score < 65) {
    return "cooling_off";
  }

  return "hot";
}

export function inferSalesActions(
  context: LeadInsightContext | null,
  leadScore: LeadScore,
  score: number
): SalesAction[] {
  const actions: SalesAction[] = [];
  const seen = new Set<SalesAction>();

  function add(action: SalesAction) {
    if (!seen.has(action)) {
      seen.add(action);
      actions.push(action);
    }
  }

  const intentTypes = new Set<EventType>(
    context?.intentActions.map((a) => a.eventType) ?? []
  );

  if (
    intentTypes.has("click_to_call") ||
    context?.formSubmitted ||
    (leadScore === "buy_now" && score >= 85)
  ) {
    add("call_customer");
  }

  if (
    intentTypes.has("finance_click") ||
    intentTypes.has("payment_click") ||
    context?.formStarted
  ) {
    add("send_payment_options");
  }

  if (intentTypes.has("trade_click")) {
    add("send_trade_appraisal");
  }

  if (
    leadScore === "buy_now" ||
    leadScore === "hot" ||
    (context?.vehiclesViewed.length ?? 0) >= 2
  ) {
    add("invite_test_drive");
  }

  if (actions.length === 0) {
    if (leadScore === "warm") add("send_payment_options");
    else if (leadScore === "cold") add("invite_test_drive");
    else add("call_customer");
  }

  return actions.slice(0, 3);
}
