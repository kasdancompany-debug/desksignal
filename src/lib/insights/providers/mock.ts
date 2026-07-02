import type { InsightProvider, LeadInsight, LeadInsightContext } from "../types";
import { inferShoppingStage, inferRecommendedAction } from "../templates";

function formatVehicle(v: LeadInsightContext["vehiclesViewed"][0]): string {
  const parts = [v.year, v.make, v.model, v.trim].filter(Boolean);
  return parts.join(" ") || v.vin || "Unknown vehicle";
}

export class MockInsightProvider implements InsightProvider {
  readonly name = "mock";

  async generate(context: LeadInsightContext): Promise<LeadInsight> {
    const vehiclesViewed = context.vehiclesViewed.map(formatVehicle);
    const visitFrequency = describeVisitFrequency(context);
    const highestIntentActions = describeIntentActions(context);
    const shoppingStage = inferShoppingStage(context);
    const recommendedAction = inferRecommendedAction(context, shoppingStage);
    const summary = buildSummary(
      context,
      vehiclesViewed,
      visitFrequency,
      highestIntentActions,
      shoppingStage,
      recommendedAction
    );

    return {
      visitorId: context.visitorId,
      vin: context.vin,
      summary,
      vehiclesViewed,
      visitFrequency,
      highestIntentActions,
      shoppingStage,
      recommendedAction,
      generatedAt: new Date().toISOString(),
      provider: this.name,
    };
  }
}

function describeVisitFrequency(context: LeadInsightContext): string {
  const window =
    context.visitWindowHours >= 48
      ? `${Math.round(context.visitWindowHours / 24)} days`
      : `${context.visitWindowHours} hours`;

  if (context.visitCount <= 1) {
    return `First visit within the last ${window}`;
  }

  return `Returned ${context.visitCount} times in ${window}`;
}

function describeIntentActions(context: LeadInsightContext): string[] {
  const highIntentTypes = new Set([
    "form_submit",
    "form_start",
    "click_to_call",
    "finance_click",
    "payment_click",
    "trade_click",
  ]);

  const actions = context.intentActions
    .filter((a) => highIntentTypes.has(a.eventType) || a.eventType === "vin_view")
    .slice(0, 4)
    .map((a) => {
      if (a.count > 1) return `${a.label} (${a.count}×)`;
      return a.label;
    });

  if (context.formStarted && !context.formSubmitted) {
    actions.push("Started contact form (not submitted)");
  }

  return actions.length > 0 ? actions : ["Browsing inventory"];
}

function buildSummary(
  context: LeadInsightContext,
  vehicles: string[],
  visitFrequency: string,
  actions: string[],
  stage: string,
  recommendation: string
): string {
  const parts: string[] = ["Anonymous shopper"];

  if (context.visitCount > 1) {
    parts.push(visitFrequency.toLowerCase());
  } else {
    parts.push("is actively browsing");
  }

  if (vehicles.length > 0) {
    const primary = context.vehiclesViewed[0];
    if (primary && primary.viewCount > 1) {
      parts.push(
        `viewed the ${formatVehicle(primary)} ${primary.viewCount} times`
      );
    } else if (vehicles.length === 1) {
      parts.push(`focused on the ${vehicles[0]}`);
    } else {
      parts.push(
        `researched ${vehicles.slice(0, 3).join(", ")}`
      );
    }
  }

  const clickActions = actions.filter(
    (a) =>
      !a.includes("not submitted") &&
      !a.includes("Vehicle detail") &&
      !a.includes("Browsing")
  );

  if (clickActions.length > 0) {
    parts.push(`clicked ${clickActions.join(", ").toLowerCase()}`);
  }

  if (context.formStarted && !context.formSubmitted) {
    parts.push("started a contact form but did not submit");
  } else if (context.formSubmitted) {
    parts.push("submitted a contact form");
  }

  const narrative = parts.join(", ") + ".";
  return `${narrative} Shopping stage: ${stage}. Recommended action: ${recommendation}`;
}
