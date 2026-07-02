import { NextRequest, NextResponse } from "next/server";
import { getDefaultSiteId } from "@/lib/pixel/config";
import { getPixelInstallStatus } from "@/lib/pixel/status";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const siteId =
    request.nextUrl.searchParams.get("site") ?? getDefaultSiteId();

  const { status, lastEventAt } = getPixelInstallStatus(siteId);

  return NextResponse.json({ siteId, status, lastEventAt });
}
