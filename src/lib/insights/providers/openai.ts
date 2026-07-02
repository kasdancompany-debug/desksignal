import type { LeadInsightContext } from "../types";
import type { InsightProvider, LeadInsight } from "../types";
import { inferShoppingStage, inferRecommendedAction } from "../templates";
import { MockInsightProvider } from "./mock";

/**
 * OpenAI-backed insight provider (not yet wired).
 * Set OPENAI_API_KEY and INSIGHT_PROVIDER=openai to enable.
 */
export class OpenAIInsightProvider implements InsightProvider {
  readonly name = "openai";
  private fallback = new MockInsightProvider();

  async generate(context: LeadInsightContext): Promise<LeadInsight> {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.warn(
        "[insights] OPENAI_API_KEY not set — falling back to mock provider"
      );
      const insight = await this.fallback.generate(context);
      return { ...insight, provider: "mock (openai unavailable)" };
    }

    // Future: call OpenAI with structured prompt built from context
    // const prompt = buildOpenAIPrompt(context);
    // const response = await fetch("https://api.openai.com/v1/chat/completions", { ... });

    const insight = await this.fallback.generate(context);
    return { ...insight, provider: this.name };
  }
}

export function buildOpenAIPrompt(context: LeadInsightContext): string {
  const stage = inferShoppingStage(context);
  const action = inferRecommendedAction(context, stage);

  return `You are a dealership sales intelligence assistant. Write a concise plain-English summary for a BDC manager about an anonymous website shopper.

Visitor score: ${context.score}/100 (${context.tier})
Visit frequency: ${context.visitCount} visits in ${context.visitWindowHours} hours
Vehicles viewed: ${context.vehiclesViewed.map((v) => [v.year, v.make, v.model, v.trim].filter(Boolean).join(" ")).join("; ")}
Intent signals: ${context.intentActions.map((a) => `${a.label} (${a.count})`).join(", ")}
Form started: ${context.formStarted}, submitted: ${context.formSubmitted}
Shopping stage: ${stage}
Suggested action: ${action}

Write 2-3 sentences in plain English. End with "Recommended action: ..."`;
}
