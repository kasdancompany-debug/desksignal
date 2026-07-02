import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ingestEvent } from "@/lib/tracking/ingest";
import { recordPixelEvent } from "@/lib/pixel/event-store";
import { originMatchesDomain, resolveSite } from "@/lib/tracking/resolve-site";
import { EVENT_TYPES, type TrackPayload } from "@/lib/tracking/types";
import { sanitizeVin } from "@/lib/tracking/vin";

export const runtime = "nodejs";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    let body: unknown;

    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    const payload = validatePayload(body);
    if (!payload) {
      return json({ error: "Invalid payload" }, 400);
    }

    const supabase = createAdminClient();
    if (!supabase) {
      recordPixelEvent({
        siteId: payload.site_id,
        eventType: payload.event_type,
        url: payload.url,
        vin: payload.vin,
        visitorKey: payload.visitor_key,
        metadata: payload.metadata,
        source: "live",
      });
      return json({ ok: true, demo: true }, 200);
    }

    const site = await resolveSite(supabase, payload.site_id);
    if (!site) {
      return json({ error: "Unknown or inactive site" }, 404);
    }

    const origin =
      request.headers.get("origin") ??
      (payload.url ? safeOrigin(payload.url) : null);

    if (!originMatchesDomain(origin, site.domain)) {
      return json({ error: "Origin not allowed for this site" }, 403);
    }

    const dnt =
      request.headers.get("dnt") === "1" ||
      request.headers.get("sec-gpc") === "1";
    if (dnt) {
      return json({ ok: true, skipped: true }, 200);
    }

    if (payload.vin) {
      payload.vin = sanitizeVin(payload.vin);
    }

    const result = await ingestEvent(supabase, site, payload, {
      userAgent: request.headers.get("user-agent") ?? undefined,
      origin,
    });

    recordPixelEvent({
      siteId: payload.site_id,
      eventType: payload.event_type,
      url: payload.url,
      vin: payload.vin,
      visitorKey: payload.visitor_key,
      metadata: payload.metadata,
      source: "live",
    });

    return json(result, 200);
  } catch (error) {
    console.error("[track]", error);
    return json({ error: "Internal error" }, 500);
  }
}

function json(data: unknown, status: number) {
  return NextResponse.json(data, { status, headers: CORS_HEADERS });
}

function safeOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function validatePayload(body: unknown): TrackPayload | null {
  if (!body || typeof body !== "object") return null;

  const b = body as Record<string, unknown>;

  if (typeof b.site_id !== "string" || !b.site_id) return null;
  if (typeof b.visitor_key !== "string" || !b.visitor_key) return null;
  if (typeof b.session_key !== "string" || !b.session_key) return null;
  if (typeof b.event_type !== "string") return null;
  if (!EVENT_TYPES.includes(b.event_type as TrackPayload["event_type"])) {
    return null;
  }

  const payload: TrackPayload = {
    site_id: b.site_id.slice(0, 64),
    visitor_key: b.visitor_key.slice(0, 128),
    session_key: b.session_key.slice(0, 128),
    event_type: b.event_type as TrackPayload["event_type"],
  };

  if (typeof b.url === "string") payload.url = b.url.slice(0, 2048);
  if (typeof b.referrer === "string") payload.referrer = b.referrer.slice(0, 2048);
  if (typeof b.vin === "string") payload.vin = b.vin.slice(0, 17);
  if (typeof b.make === "string") payload.make = b.make.slice(0, 64);
  if (typeof b.model === "string") payload.model = b.model.slice(0, 64);
  if (typeof b.year === "number" && b.year > 1900 && b.year < 2100) {
    payload.year = b.year;
  }
  if (typeof b.price === "number" && b.price >= 0) payload.price = b.price;
  if (b.metadata && typeof b.metadata === "object" && !Array.isArray(b.metadata)) {
    payload.metadata = b.metadata as Record<string, unknown>;
  }

  return payload;
}
