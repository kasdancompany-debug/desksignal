import type { LeadInsightContext } from "@/lib/insights/types";
import { formatVehicleLabel, primaryVehicle } from "./detect";

const DEFAULT_GROSS_PROFIT = 3200;

export function estimateGrossProfit(vehiclePrice?: number): number {
  if (!vehiclePrice || vehiclePrice <= 0) return DEFAULT_GROSS_PROFIT;

  const raw = Math.round(vehiclePrice * 0.092);
  return Math.min(5500, Math.max(1800, raw));
}

export function estimateDealProbability(context: LeadInsightContext): number {
  let probability = (context.score / 100) * 0.68;

  if (context.formStarted && !context.formSubmitted) {
    probability += 0.12;
  }

  if (context.intentActions.some((a) => a.eventType === "finance_click")) {
    probability += 0.06;
  }

  if (context.visitCount >= 3) {
    probability += 0.04;
  }

  const primary = primaryVehicle(context);
  if (primary && primary.viewCount >= 4) {
    probability += 0.03;
  }

  return Math.round(Math.min(0.78, Math.max(0.28, probability)) * 100) / 100;
}

export function estimateLostRevenue(
  grossProfit: number,
  dealProbability: number
): number {
  return Math.round(grossProfit * dealProbability);
}

export function buildFollowUpRecommendations(
  context: LeadInsightContext,
  vehicleLabel: string
): string[] {
  const recommendations: string[] = [];
  const hoursSince =
    (Date.now() - new Date(context.lastSeenAt).getTime()) / (1000 * 60 * 60);

  if (hoursSince < 24) {
    recommendations.push(
      `Call within 2 hours — shopper abandoned a form on the ${vehicleLabel} while researching finance.`
    );
  } else {
    recommendations.push(
      `Re-engage with a personal call — last active ${Math.round(hoursSince)}h ago on the ${vehicleLabel}.`
    );
  }

  if (context.intentActions.some((a) => a.eventType === "finance_click")) {
    recommendations.push(
      "Send payment options email with pre-qualification link and out-the-door estimate."
    );
  }

  if (context.intentActions.some((a) => a.eventType === "trade_click")) {
    recommendations.push(
      "Include a trade-in appraisal offer to reduce friction on the unfinished application."
    );
  } else {
    recommendations.push(
      `SMS follow-up: reference their ${context.vehiclesViewed.length > 1 ? "short list" : "top pick"} and offer a no-pressure test drive.`
    );
  }

  if (context.score >= 75) {
    recommendations.push(
      "Escalate to senior BDC — high intent score with abandoned finance form is a priority recovery."
    );
  }

  recommendations.push(
    "Use AI BDC Assistant to generate Friendly, Urgent, and Consultative recovery copy."
  );

  return recommendations.slice(0, 4);
}
