import { NextRequest, NextResponse } from "next/server";
import { buildPixelScript } from "@/lib/pixel/script";
import { resolveSite } from "@/lib/tracking/resolve-site";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function getEndpoint(request: NextRequest): string {
  const origin = request.nextUrl.origin;
  return `${origin}/api/track`;
}

export async function GET(request: NextRequest) {
  const siteId = request.nextUrl.searchParams.get("site");

  if (!siteId || siteId.length > 64) {
    return new NextResponse("// SignalDesk: missing or invalid site parameter", {
      status: 400,
      headers: { "Content-Type": "application/javascript; charset=utf-8" },
    });
  }

  const supabase = createAdminClient();
  if (supabase) {
    const site = await resolveSite(supabase, siteId);
    if (!site) {
      return new NextResponse("// SignalDesk: unknown or inactive site", {
        status: 404,
        headers: { "Content-Type": "application/javascript; charset=utf-8" },
      });
    }
  }

  const script = buildPixelScript(siteId, getEndpoint(request));

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
