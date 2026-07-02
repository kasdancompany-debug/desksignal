import type { InsightProvider } from "../types";
import { MockInsightProvider } from "./mock";
import { OpenAIInsightProvider } from "./openai";

let cachedProvider: InsightProvider | null = null;

export function getInsightProvider(
  override?: "mock" | "openai"
): InsightProvider {
  const name =
    override ?? (process.env.INSIGHT_PROVIDER as "mock" | "openai") ?? "mock";

  if (cachedProvider && cachedProvider.name === name) {
    return cachedProvider;
  }

  cachedProvider =
    name === "openai" ? new OpenAIInsightProvider() : new MockInsightProvider();

  return cachedProvider;
}
