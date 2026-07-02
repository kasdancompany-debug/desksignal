import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeadScore } from "@/types";
import type { EventType } from "@/lib/tracking/types";
import { computeLeadScore, scoreToTier } from "@/lib/scoring/engine";
import { visitorSessions } from "@/lib/placeholder-data";
import { visitorInsightProfiles, vinInsightProfiles } from "./mock-profiles";
import type { IntentAction, LeadInsightContext, VehicleViewSummary } from "./types";

export async function resolveVisitorContext(
  visitorId: string,
  _supabase?: SupabaseClient | null
): Promise<LeadInsightContext | null> {
  const profile = visitorInsightProfiles[visitorId];
  if (profile) return profile;

  const session = visitorSessions.find((s) => s.visitorId === visitorId);
  if (!session) return null;

  if (session.leadScore !== "hot" && session.leadScore !== "buy_now") {
    return null;
  }

  return buildContextFromSession(session);
}

export async function resolveVinContext(
  vin: string,
  _supabase?: SupabaseClient | null
): Promise<LeadInsightContext | null> {
  if (vinInsightProfiles[vin]) return vinInsightProfiles[vin];

  const hotVisitor = visitorSessions
    .filter((s) => s.leadScore === "hot" || s.leadScore === "buy_now")
    .sort((a, b) => b.score - a.score)[0];

  if (!hotVisitor) return null;

  const context = await resolveVisitorContext(hotVisitor.visitorId);
  if (!context) return null;

  return { ...context, vin };
}

async function buildContextFromSession(session: {
  visitorId: string;
  score: number;
  leadScore: LeadScore;
  isReturnVisitor: boolean;
  vehiclesViewed: number;
  device: string;
  location: string;
  source: string;
  startedAt: string;
  lastActiveAt: string;
}): Promise<LeadInsightContext> {
  return {
    visitorId: session.visitorId,
    score: session.score,
    tier: session.leadScore,
    visitCount: session.isReturnVisitor ? 2 : 1,
    visitWindowHours: 24,
    firstSeenAt: session.startedAt,
    lastSeenAt: session.lastActiveAt,
    vehiclesViewed: Array.from({ length: session.vehiclesViewed }, (_, i) => ({
      make: "Vehicle",
      model: `#${i + 1}`,
      viewCount: 1,
    })),
    intentActions: [{ eventType: "vin_view", label: "Vehicle detail views", count: session.vehiclesViewed }],
    device: session.device,
    location: session.location,
    source: session.source,
    formStarted: false,
    formSubmitted: false,
  };
}

export function contextFromEvents(
  visitorId: string,
  events: Array<{
    event_type: EventType;
    vin?: string | null;
    make?: string | null;
    model?: string | null;
    year?: number | null;
    created_at: string;
    metadata?: Record<string, unknown>;
  }>
): LeadInsightContext | null {
  if (events.length === 0) return null;

  const scoreResult = computeLeadScore(
    events.map((e) => ({
      event_type: e.event_type,
      vin: e.vin,
      created_at: e.created_at,
      metadata: e.metadata,
    }))
  );

  if (scoreResult.tier !== "hot" && scoreResult.tier !== "buy_now") {
    return null;
  }

  const vinMap = new Map<string, VehicleViewSummary>();
  for (const event of events) {
    if (!event.vin) continue;
    const existing = vinMap.get(event.vin) ?? {
      vin: event.vin,
      year: event.year ?? undefined,
      make: event.make ?? undefined,
      model: event.model ?? undefined,
      viewCount: 0,
    };
    existing.viewCount += 1;
    vinMap.set(event.vin, existing);
  }

  const intentMap = new Map<EventType, IntentAction>();
  const intentLabels: Partial<Record<EventType, string>> = {
    finance_click: "Finance calculator",
    payment_click: "Payment options",
    trade_click: "Trade-in valuation",
    form_start: "Contact form",
    form_submit: "Form submission",
    click_to_call: "Click-to-call",
    vin_view: "Vehicle detail views",
    return_visit: "Return visits",
  };

  for (const event of events) {
    const label = intentLabels[event.event_type];
    if (!label) continue;
    const existing = intentMap.get(event.event_type) ?? {
      eventType: event.event_type,
      label,
      count: 0,
    };
    existing.count += 1;
    intentMap.set(event.event_type, existing);
  }

  const timestamps = events.map((e) => new Date(e.created_at).getTime());
  const firstSeenAt = new Date(Math.min(...timestamps)).toISOString();
  const lastSeenAt = new Date(Math.max(...timestamps)).toISOString();
  const visitWindowHours = Math.max(
    1,
    Math.round((Math.max(...timestamps) - Math.min(...timestamps)) / 3600000)
  );
  const days = new Set(events.map((e) => e.created_at.slice(0, 10)));

  return {
    visitorId,
    score: scoreResult.score,
    tier: scoreToTier(scoreResult.score) as LeadScore,
    visitCount: days.size,
    visitWindowHours,
    firstSeenAt,
    lastSeenAt,
    vehiclesViewed: [...vinMap.values()].sort((a, b) => b.viewCount - a.viewCount),
    intentActions: [...intentMap.values()].sort((a, b) => b.count - a.count),
    formStarted: events.some((e) => e.event_type === "form_start"),
    formSubmitted: events.some((e) => e.event_type === "form_submit"),
  };
}
