import { createAdminClient } from "@/lib/supabase/admin";
import { getInsightProvider } from "./providers";
import { resolveVisitorContext, resolveVinContext, contextFromEvents } from "./resolve-context";
import type { GenerateInsightOptions, LeadInsight } from "./types";

export async function generateLeadInsight(
  visitorId: string,
  options?: GenerateInsightOptions
): Promise<LeadInsight | null> {
  const supabase = createAdminClient();
  let context = await resolveVisitorContext(visitorId, supabase);

  if (!context && supabase) {
    context = await loadContextFromSupabase(supabase, visitorId);
  }

  if (!context) return null;

  const provider = getInsightProvider(options?.provider);
  return provider.generate(context);
}

export async function generateVinInsight(
  vin: string,
  options?: GenerateInsightOptions
): Promise<LeadInsight | null> {
  const context = await resolveVinContext(vin);
  if (!context) return null;

  const provider = getInsightProvider(options?.provider);
  const insight = await provider.generate(context);
  return { ...insight, vin };
}

export async function generateInsightsForHotVisitors(): Promise<LeadInsight[]> {
  const { visitorSessions } = await import("@/lib/placeholder-data");
  const hotVisitors = [
    ...new Set(
      visitorSessions
        .filter((s) => s.leadScore === "hot" || s.leadScore === "buy_now")
        .map((s) => s.visitorId)
    ),
  ];

  const insights: LeadInsight[] = [];
  for (const visitorId of hotVisitors) {
    const insight = await generateLeadInsight(visitorId);
    if (insight) insights.push(insight);
  }

  return insights.sort((a, b) => {
    const scoreA = visitorSessions.find((s) => s.visitorId === a.visitorId)?.score ?? 0;
    const scoreB = visitorSessions.find((s) => s.visitorId === b.visitorId)?.score ?? 0;
    return scoreB - scoreA;
  });
}

async function loadContextFromSupabase(
  supabase: NonNullable<ReturnType<typeof createAdminClient>>,
  visitorId: string
) {
  const { data: visitor } = await supabase
    .from("visitors")
    .select("id, visitor_key, device, location, source, first_seen_at, last_seen_at, visit_count")
    .or(`id.eq.${visitorId},visitor_key.eq.${visitorId}`)
    .maybeSingle();

  if (!visitor) return null;

  const { data: events } = await supabase
    .from("events")
    .select("event_type, vin, make, model, year, created_at, metadata")
    .eq("visitor_id", visitor.id)
    .order("created_at", { ascending: true });

  if (!events?.length) return null;

  const context = contextFromEvents(visitor.visitor_key, events);
  if (!context) return null;

  return {
    ...context,
    visitorId: visitor.visitor_key,
    device: visitor.device ?? undefined,
    location: visitor.location ?? undefined,
    source: visitor.source ?? undefined,
    visitCount: visitor.visit_count,
  };
}
