import type { LeadScore } from "@/types";
import type { EventType } from "@/lib/tracking/types";
import type { LeadInsightContext, VehicleViewSummary } from "@/lib/insights/types";
import { inferRecommendedAction, inferShoppingStage } from "@/lib/insights/templates";

export interface HighIntentAlert {
  id: string;
  visitorId: string;
  score: number;
  leadScore: LeadScore;
  vehiclesViewed: string[];
  visitCount: number;
  totalMinutes: number;
  intentSignals: string[];
  recommendedAction: string;
  createdAt: string;
  device?: string;
  location?: string;
}

const HIGH_INTENT_EVENTS = new Set<EventType>([
  "finance_click",
  "payment_click",
  "trade_click",
  "form_start",
  "form_submit",
  "click_to_call",
]);

function formatVehicleLabel(vehicle: VehicleViewSummary): string {
  const parts = [vehicle.year, vehicle.model, vehicle.trim].filter(Boolean);
  if (parts.length > 0) return parts.join(" ");
  return [vehicle.make, vehicle.model, vehicle.trim].filter(Boolean).join(" ") || "Unknown vehicle";
}

function formatIntentSignal(eventType: EventType, label: string, count: number): string {
  const normalized = label.toLowerCase();

  if (eventType === "finance_click") {
    return count > 1 ? `Finance page clicked (${count}×)` : "Finance page clicked";
  }
  if (eventType === "payment_click") {
    return count > 1 ? `Payment page clicked (${count}×)` : "Payment page clicked";
  }
  if (eventType === "trade_click") {
    return count > 1 ? `Trade-in page clicked (${count}×)` : "Trade-in page clicked";
  }
  if (eventType === "click_to_call") {
    return count > 1 ? `Click-to-call (${count}×)` : "Click-to-call triggered";
  }
  if (eventType === "form_start") {
    return count > 1 ? `Form started (${count}×)` : "Form started";
  }
  if (eventType === "form_submit") {
    return count > 1 ? `Form submitted (${count}×)` : "Form submitted";
  }

  if (normalized.includes("click")) return label;
  return `${label} clicked`;
}

function estimateEngagementMinutes(context: LeadInsightContext): number {
  if (context.totalEngagementMinutes != null) {
    return context.totalEngagementMinutes;
  }

  const vinViews = context.intentActions
    .filter((a) => a.eventType === "vin_view")
    .reduce((sum, a) => sum + a.count, 0);

  return Math.max(3, Math.round(vinViews * 2.1 + context.visitCount * 1.5));
}

function buildIntentSignals(context: LeadInsightContext): string[] {
  const signals = context.intentActions
    .filter((a) => HIGH_INTENT_EVENTS.has(a.eventType))
    .map((a) => formatIntentSignal(a.eventType, a.label, a.count));

  if (context.formStarted && !context.formSubmitted) {
    signals.push("Contact form started (not submitted)");
  }

  return signals;
}

export function qualifiesAsHighIntent(context: LeadInsightContext): boolean {
  if (context.tier !== "hot" && context.tier !== "buy_now") return false;

  const hasIntentSignal = context.intentActions.some((a) =>
    HIGH_INTENT_EVENTS.has(a.eventType)
  );

  const comparingModels =
    context.vehiclesViewed.length >= 2 &&
    context.vehiclesViewed.filter((v) => v.model).length >= 2;

  return hasIntentSignal || comparingModels || context.visitCount >= 3;
}

export function buildHighIntentAlert(context: LeadInsightContext): HighIntentAlert {
  const shoppingStage = inferShoppingStage(context);
  const recommendedAction = inferRecommendedAction(context, shoppingStage);
  const intentSignals = buildIntentSignals(context);

  return {
    id: `hia_${context.visitorId}`,
    visitorId: context.visitorId,
    score: context.score,
    leadScore: context.tier,
    vehiclesViewed: context.vehiclesViewed.map(formatVehicleLabel),
    visitCount: context.visitCount,
    totalMinutes: estimateEngagementMinutes(context),
    intentSignals,
    recommendedAction,
    createdAt: context.lastSeenAt,
    device: context.device,
    location: context.location,
  };
}

export async function getHighIntentAlerts(): Promise<HighIntentAlert[]> {
  const { visitorSessions } = await import("@/lib/placeholder-data");
  const { resolveVisitorContext } = await import("@/lib/insights/resolve-context");

  const candidateIds = [
    ...new Set(
      visitorSessions
        .filter((s) => s.leadScore === "hot" || s.leadScore === "buy_now")
        .map((s) => s.visitorId)
    ),
  ];

  const alerts: HighIntentAlert[] = [];

  for (const visitorId of candidateIds) {
    const context = await resolveVisitorContext(visitorId);
    if (!context || !qualifiesAsHighIntent(context)) continue;
    alerts.push(buildHighIntentAlert(context));
  }

  return alerts.sort((a, b) => b.score - a.score);
}
