import type { LeadInsightContext } from "@/lib/insights/types";

export function isLostOpportunity(context: LeadInsightContext): boolean {
  if (context.formSubmitted) return false;

  const multiVehicleViews =
    context.vehiclesViewed.some((v) => v.viewCount >= 2) ||
    context.vehiclesViewed.reduce((sum, v) => sum + v.viewCount, 0) >= 3;

  const financeClicked = context.intentActions.some(
    (a) => a.eventType === "finance_click" || a.eventType === "payment_click"
  );

  const formStarted =
    context.formStarted ||
    context.intentActions.some((a) => a.eventType === "form_start");

  return multiVehicleViews && financeClicked && formStarted;
}

export function formatVehicleLabel(
  vehicle: LeadInsightContext["vehiclesViewed"][0]
): string {
  const parts = [vehicle.year, vehicle.make, vehicle.model, vehicle.trim].filter(
    Boolean
  );
  return parts.join(" ") || "Unknown vehicle";
}

export function primaryVehicle(context: LeadInsightContext) {
  return [...context.vehiclesViewed].sort((a, b) => b.viewCount - a.viewCount)[0];
}

export function buildAbandonmentSignals(context: LeadInsightContext): string[] {
  const signals: string[] = [];
  const primary = primaryVehicle(context);

  if (primary && primary.viewCount >= 2) {
    signals.push(`Viewed ${formatVehicleLabel(primary)} ${primary.viewCount}×`);
  }

  const finance = context.intentActions.find(
    (a) => a.eventType === "finance_click" || a.eventType === "payment_click"
  );
  if (finance) {
    signals.push(
      finance.eventType === "finance_click"
        ? "Finance page clicked"
        : "Payment calculator used"
    );
  }

  if (context.formStarted) {
    signals.push("Form started — not submitted");
  }

  return signals;
}
