import { NextRequest, NextResponse } from "next/server";
import { getDefaultSiteId } from "@/lib/pixel/config";
import { getRecentPixelEvents } from "@/lib/pixel/event-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const siteId =
    request.nextUrl.searchParams.get("site") ?? getDefaultSiteId();
  const limit = Math.min(
    50,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit") ?? 25))
  );

  const events = getRecentPixelEvents(siteId, limit);

  return NextResponse.json({ siteId, events });
}
