import { NextRequest, NextResponse } from "next/server";
import { getDefaultSiteId } from "@/lib/pixel/config";
import { recordPixelEvent } from "@/lib/pixel/event-store";
import { dealershipSettings } from "@/lib/placeholder-data";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let siteId = getDefaultSiteId();

  try {
    const body = await request.json();
    if (typeof body?.siteId === "string" && body.siteId) {
      siteId = body.siteId;
    }
  } catch {
    // optional body
  }

  const event = recordPixelEvent({
    siteId,
    eventType: "page_view",
    url: `${dealershipSettings.website}/pixel-test`,
    visitorKey: `test_${Date.now()}`,
    source: "test",
    metadata: {
      trigger: "pixel_test_button",
      title: "SignalDesk Pixel Test",
      note: "Manual test from Pixel Install page",
    },
  });

  return NextResponse.json({
    ok: true,
    message: "Test event recorded. Check the event debugger below.",
    event,
  });
}
