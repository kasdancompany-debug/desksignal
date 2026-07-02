import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventType, TrackPayload } from "@/lib/tracking/types";
import {
  computeLeadScore,
  crossedThreshold,
  tierLabel,
  type ScoringEvent,
} from "./engine";

interface PersistScoreInput {
  dealershipId: string;
  visitorId: string;
  sessionId: string;
  eventId: string;
  triggerEvent: TrackPayload;
  visitorKey?: string;
}

export async function computeAndPersistLeadScore(
  supabase: SupabaseClient,
  input: PersistScoreInput
): Promise<{ score: number; tier: string; alertsCreated: number }> {
  const { data: events, error } = await supabase
    .from("events")
    .select("event_type, vin, created_at, metadata")
    .eq("dealership_id", input.dealershipId)
    .eq("visitor_id", input.visitorId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  const scoringEvents: ScoringEvent[] = (events ?? []).map((e) => ({
    event_type: e.event_type as EventType,
    vin: e.vin,
    created_at: e.created_at,
    metadata: (e.metadata as Record<string, unknown>) ?? {},
  }));

  const result = computeLeadScore(scoringEvents);

  const { data: previous } = await supabase
    .from("lead_scores")
    .select("score")
    .eq("visitor_id", input.visitorId)
    .order("computed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const previousScore = previous?.score ?? 0;

  const factorsRecord = Object.fromEntries(
    result.factors.map((f) => [f.key, { label: f.label, points: f.points }])
  );

  await supabase.from("lead_scores").insert({
    dealership_id: input.dealershipId,
    visitor_id: input.visitorId,
    session_id: input.sessionId,
    score: result.score,
    tier: mapTierToDb(result.tier),
    factors: factorsRecord,
  });

  let alertsCreated = 0;

  if (crossedThreshold(previousScore, result.score, 50)) {
    await createThresholdAlert(supabase, input, result.score, result.tier, 50);
    alertsCreated++;
  }

  if (crossedThreshold(previousScore, result.score, 75)) {
    await createThresholdAlert(supabase, input, result.score, result.tier, 75);
    alertsCreated++;
  }

  return { score: result.score, tier: result.tier, alertsCreated };
}

async function createThresholdAlert(
  supabase: SupabaseClient,
  input: PersistScoreInput,
  score: number,
  tier: string,
  threshold: 75 | 50
) {
  const isHighPriority = threshold === 75;
  const label = tierLabel(tier as "cold" | "warm" | "hot" | "buy_now");

  const title = isHighPriority
    ? `Buy Now — score crossed ${threshold}`
    : `Hot lead — score crossed ${threshold}`;

  const description = isHighPriority
    ? `Anonymous visitor reached ${score}/100 (${label}). Immediate sales follow-up recommended.`
    : `Anonymous visitor reached ${score}/100 (${label}). Review their browsing activity and engage.`;

  await supabase.from("alerts").insert({
    dealership_id: input.dealershipId,
    visitor_id: input.visitorId,
    session_id: input.sessionId,
    event_id: input.eventId,
    event_type: input.triggerEvent.event_type,
    title,
    description,
    vin: input.triggerEvent.vin,
    make: input.triggerEvent.make,
    model: input.triggerEvent.model,
    year: input.triggerEvent.year,
    score,
    tier: mapTierToDb(tier as "cold" | "warm" | "hot" | "buy_now"),
  });
}

function mapTierToDb(tier: "cold" | "warm" | "hot" | "buy_now"): string {
  return tier;
}
