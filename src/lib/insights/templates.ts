import type { LeadInsightContext } from "./types";

export function inferShoppingStage(context: LeadInsightContext): string {
  if (context.formSubmitted) return "Ready to buy";
  if (context.formStarted) return "Considering purchase";
  if (
    context.intentActions.some((a) =>
      ["finance_click", "payment_click", "trade_click"].includes(a.eventType)
    )
  ) {
    return "Evaluating payment options";
  }
  if (context.intentActions.some((a) => a.eventType === "click_to_call")) {
    return "Seeking direct contact";
  }
  if (context.vehiclesViewed.length >= 3 || context.visitCount >= 3) {
    return "Comparing options";
  }
  if (
    context.vehiclesViewed.some((v) => v.viewCount > 1) ||
    context.visitCount > 1
  ) {
    return "Narrowing choices";
  }
  return "Early research";
}

export function inferRecommendedAction(
  context: LeadInsightContext,
  stage: string
): string {
  if (context.formSubmitted) {
    return "Call within 5 minutes while the lead is hot — form was submitted.";
  }

  if (context.intentActions.some((a) => a.eventType === "finance_click")) {
    return "Payment-focused follow up.";
  }

  if (context.formStarted && !context.formSubmitted) {
    if (
      context.intentActions.some((a) => a.eventType === "payment_click")
    ) {
      return "Retarget with a payment-focused offer or have BDC follow up if contact info is available.";
    }
    return "Send a personalized follow-up — shopper started a form but didn't finish.";
  }

  if (context.intentActions.some((a) => a.eventType === "click_to_call")) {
    return "Ensure BDC is staffed to answer callbacks and reference their most-viewed vehicle.";
  }

  if (stage === "Evaluating payment options") {
    return "Send payment breakdown or pre-qualification link for their top-viewed vehicle.";
  }

  if (context.tier === "buy_now") {
    return "Priority outreach — invite for test drive on their most-viewed VIN today.";
  }

  if (context.vehiclesViewed.length >= 3) {
    return "Offer a side-by-side comparison email for their top 2–3 vehicles.";
  }

  return "Add to nurture campaign with inventory highlights matching their browsing history.";
}
