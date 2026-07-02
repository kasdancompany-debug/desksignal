import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventType, ResolvedSite, TrackPayload } from "./types";
import { upsertVehicleActivity } from "./vehicle-activity";
import { mergeVehicleMeta } from "./vehicle-meta";
import { sanitizeVin } from "./vin";
import { computeAndPersistLeadScore } from "@/lib/scoring/persist";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

interface IngestResult {
  ok: true;
  event_id: string;
}

export async function ingestEvent(
  supabase: SupabaseClient,
  site: ResolvedSite,
  payload: TrackPayload,
  requestMeta: { userAgent?: string; origin?: string | null }
): Promise<IngestResult> {
  const vin = sanitizeVin(payload.vin);
  const vehicleMeta = vin ? mergeVehicleMeta(payload) : null;
  const metadata = {
    ...(payload.metadata ?? {}),
    session_key: payload.session_key,
    user_agent: requestMeta.userAgent,
    ...(vehicleMeta ? { vehicle: vehicleMeta } : {}),
  };

  const utm = extractUtm(payload.url);
  if (utm) Object.assign(metadata, utm);

  const visitor = await upsertVisitor(
    supabase,
    site,
    payload,
    metadata,
    requestMeta
  );
  const { session, isNewSession } = await upsertSession(
    supabase,
    site,
    visitor.id,
    visitor.visit_count,
    payload,
    metadata
  );

  if (isNewSession && !visitor.isNewVisitor) {
    await insertEvent(supabase, {
      dealership_id: site.dealership_id,
      visitor_id: visitor.id,
      session_id: session.id,
      event_type: "return_visit",
      url: payload.url,
      referrer: payload.referrer,
      metadata,
    });
  }

  const event = await insertEvent(supabase, {
    dealership_id: site.dealership_id,
    visitor_id: visitor.id,
    session_id: session.id,
    event_type: payload.event_type,
    url: payload.url,
    referrer: payload.referrer,
    vin,
    make: vehicleMeta?.make ?? payload.make,
    model: vehicleMeta?.model ?? payload.model,
    year: vehicleMeta?.year ?? payload.year,
    price: vehicleMeta?.price ?? payload.price,
    metadata,
  });

  await updateSessionCounters(supabase, session.id, payload.event_type, vin, metadata);
  if (vin) {
    await upsertVehicleActivity(
      supabase,
      site.dealership_id,
      visitor.id,
      vin,
      payload,
      payload.event_type
    );
  }

  await computeAndPersistLeadScore(supabase, {
    dealershipId: site.dealership_id,
    visitorId: visitor.id,
    sessionId: session.id,
    eventId: event.id,
    triggerEvent: payload,
    visitorKey: payload.visitor_key,
  });

  return { ok: true, event_id: event.id };
}

async function upsertVisitor(
  supabase: SupabaseClient,
  site: ResolvedSite,
  payload: TrackPayload,
  metadata: Record<string, unknown>,
  requestMeta: { userAgent?: string }
): Promise<{ id: string; visit_count: number; isNewVisitor: boolean }> {
  const device = detectDevice(requestMeta.userAgent);
  const source = inferSource(payload.url, payload.referrer, metadata);

  const { data: existing } = await supabase
    .from("visitors")
    .select("id, visit_count")
    .eq("dealership_id", site.dealership_id)
    .eq("visitor_key", payload.visitor_key)
    .maybeSingle();

  if (existing) {
    const { data: updated, error } = await supabase
      .from("visitors")
      .update({
        last_seen_at: new Date().toISOString(),
        source: source ?? undefined,
        device,
        metadata,
      })
      .eq("id", existing.id)
      .select("id, visit_count")
      .single();

    if (error) throw error;
    return { ...updated, isNewVisitor: false };
  }

  const { data: created, error } = await supabase
    .from("visitors")
    .insert({
      dealership_id: site.dealership_id,
      visitor_key: payload.visitor_key,
      source,
      device,
      metadata,
    })
    .select("id, visit_count")
    .single();

  if (error) throw error;
  return { ...created, isNewVisitor: true };
}

async function upsertSession(
  supabase: SupabaseClient,
  site: ResolvedSite,
  visitorId: string,
  visitCount: number,
  payload: TrackPayload,
  metadata: Record<string, unknown>
) {
  const cutoff = new Date(Date.now() - SESSION_TIMEOUT_MS).toISOString();

  const { data: existing } = await supabase
    .from("sessions")
    .select("id, page_views")
    .eq("visitor_id", visitorId)
    .eq("dealership_id", site.dealership_id)
    .filter("metadata->>session_key", "eq", payload.session_key)
    .gte("last_active_at", cutoff)
    .order("last_active_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { data: updated, error } = await supabase
      .from("sessions")
      .update({
        last_active_at: new Date().toISOString(),
        referrer: payload.referrer ?? undefined,
        metadata,
      })
      .eq("id", existing.id)
      .select("id, page_views")
      .single();

    if (error) throw error;
    return { session: updated, isNewSession: false };
  }

  const device = detectDevice(metadata.user_agent as string | undefined);
  const source = inferSource(payload.url, payload.referrer, metadata);

  const { data: created, error } = await supabase
    .from("sessions")
    .insert({
      dealership_id: site.dealership_id,
      visitor_id: visitorId,
      tracked_site_id: site.tracked_site_id,
      is_return_visitor: visitCount > 1,
      source,
      device,
      referrer: payload.referrer,
      metadata,
    })
    .select("id, page_views")
    .single();

  if (error) throw error;

  const newVisitCount = visitCount + 1;
  await supabase
    .from("visitors")
    .update({
      visit_count: newVisitCount,
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", visitorId);

  if (newVisitCount > 1) {
    await supabase
      .from("sessions")
      .update({ is_return_visitor: true })
      .eq("id", created.id);
  }

  return { session: created, isNewSession: true };
}

async function insertEvent(
  supabase: SupabaseClient,
  row: {
    dealership_id: string;
    visitor_id: string;
    session_id: string;
    event_type: EventType;
    url?: string;
    referrer?: string;
    vin?: string;
    make?: string;
    model?: string;
    year?: number;
    price?: number;
    metadata: Record<string, unknown>;
  }
) {
  const { data, error } = await supabase
    .from("events")
    .insert({
      dealership_id: row.dealership_id,
      visitor_id: row.visitor_id,
      session_id: row.session_id,
      event_type: row.event_type,
      url: row.url,
      referrer: row.referrer,
      vin: row.vin,
      make: row.make,
      model: row.model,
      year: row.year,
      price: row.price,
      metadata: row.metadata,
    })
    .select("id")
    .single();

  if (error) throw error;
  return data;
}

async function updateSessionCounters(
  supabase: SupabaseClient,
  sessionId: string,
  eventType: EventType,
  vin?: string,
  metadata?: Record<string, unknown>
) {
  const { data: session } = await supabase
    .from("sessions")
    .select("page_views, vehicles_viewed")
    .eq("id", sessionId)
    .single();

  if (!session) return;

  const updates: Record<string, number> = {};
  const isExit = metadata?.page_exit === true;

  if (eventType === "page_view" && !isExit) {
    updates.page_views = session.page_views + 1;
  }
  if (eventType === "vin_view" && vin) {
    updates.vehicles_viewed = session.vehicles_viewed + 1;
  }

  if (Object.keys(updates).length > 0) {
    await supabase.from("sessions").update(updates).eq("id", sessionId);
  }
}

function extractUtm(url?: string) {
  if (!url) return null;
  try {
    const params = new URL(url).searchParams;
    const utm: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const val = params.get(key);
      if (val) utm[key] = val;
    }
    return Object.keys(utm).length ? utm : null;
  } catch {
    return null;
  }
}

function inferSource(
  url?: string,
  referrer?: string,
  metadata?: Record<string, unknown>
): string | null {
  if (metadata?.utm_source) return String(metadata.utm_source);
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname;
    if (/google\./i.test(host)) return "Google";
    if (/facebook\./i.test(host)) return "Facebook";
    if (/bing\./i.test(host)) return "Bing";
    return host;
  } catch {
    return referrer;
  }
}

function detectDevice(userAgent?: string): string {
  if (!userAgent) return "Unknown";
  if (/mobile|android|iphone|ipod/i.test(userAgent)) return "Mobile";
  if (/ipad|tablet/i.test(userAgent)) return "Tablet";
  return "Desktop";
}
