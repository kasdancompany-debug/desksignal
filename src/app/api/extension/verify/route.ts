import { NextRequest, NextResponse } from "next/server";
import {
  extractApiKey,
  extensionUnauthorized,
  validateExtensionApiKey,
} from "@/lib/extension/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const apiKey = extractApiKey(request);

  if (!validateExtensionApiKey(apiKey)) {
    return extensionUnauthorized();
  }

  let body: { baseUrl?: string } = {};
  try {
    body = await request.json();
  } catch {
    // optional body
  }

  const baseUrl =
    body.baseUrl?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL ||
    request.nextUrl.origin;

  return NextResponse.json({
    ok: true,
    message: "API key valid",
    baseUrl,
  });
}
