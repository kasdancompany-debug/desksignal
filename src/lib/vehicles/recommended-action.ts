import type { LeadScore } from "@/types";

export interface RecommendedAction {
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
}

export function getRecommendedAction(input: {
  hotVisitors: number;
  formStarts: number;
  clickToCalls: number;
  repeatVisitors: number;
  activeShoppers: number;
  topLeadScore: number;
  topLeadTier: LeadScore;
}): RecommendedAction {
  if (input.formStarts > 0 && input.hotVisitors > 0) {
    return {
      priority: "high",
      title: "Call hot leads immediately",
      description: `${input.hotVisitors} high-intent shopper(s) started a form on this vehicle. Reach out while they're actively comparing options.`,
    };
  }

  if (input.clickToCalls > 0 && input.activeShoppers > 0) {
    return {
      priority: "high",
      title: "Follow up on click-to-call interest",
      description: `${input.clickToCalls} visitor(s) clicked to call and ${input.activeShoppers} are browsing right now. Confirm your sales team is staffed to respond.`,
    };
  }

  if (input.topLeadTier === "buy_now" || input.topLeadScore >= 75) {
    return {
      priority: "high",
      title: "Buy Now — contact immediately",
      description: `A visitor scored ${input.topLeadScore} (Buy Now). Call or text within 5 minutes for best conversion.`,
    };
  }

  if (input.topLeadTier === "hot" || input.topLeadScore >= 50) {
    return {
      priority: "high",
      title: "Prioritize outreach to top shopper",
      description: `A visitor scored ${input.topLeadScore} on this VIN. Send a personalized quote or invite them in for a test drive today.`,
    };
  }

  if (input.repeatVisitors >= 3) {
    return {
      priority: "medium",
      title: "Engage repeat browsers",
      description: `${input.repeatVisitors} visitors have returned to this vehicle multiple times. Consider a targeted email with payment options.`,
    };
  }

  if (input.activeShoppers > 0) {
    return {
      priority: "medium",
      title: "Monitor active sessions",
      description: `${input.activeShoppers} shopper(s) are viewing this vehicle now. Make sure pricing and photos are up to date.`,
    };
  }

  return {
    priority: "low",
    title: "Add to nurture campaign",
    description:
      "Traffic is steady but no high-intent signals yet. Include this VIN in your weekly inventory highlight email.",
  };
}
