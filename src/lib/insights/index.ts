export type {
  LeadInsight,
  LeadInsightContext,
  InsightProvider,
  GenerateInsightOptions,
} from "./types";

export { generateLeadInsight, generateVinInsight, generateInsightsForHotVisitors } from "./generate";
export { getInsightProvider } from "./providers";
export { inferShoppingStage, inferRecommendedAction } from "./templates";
export { scoreToTier, tierLabel } from "@/lib/scoring/engine";
