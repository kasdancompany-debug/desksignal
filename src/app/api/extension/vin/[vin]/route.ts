import { NextRequest, NextResponse } from "next/server";
import {
  extractApiKey,
  extensionUnauthorized,
  validateExtensionApiKey,
} from "@/lib/extension/auth";
import { lookupVinForExtension } from "@/lib/extension/vin-lookup";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ vin: string }> }
) {
  const apiKey = extractApiKey(request);

  if (!validateExtensionApiKey(apiKey)) {
    return extensionUnauthorized();
  }

  const { vin } = await params;
  const baseUrl =
    request.nextUrl.searchParams.get("baseUrl")?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL ||
    request.nextUrl.origin;

  const data = await lookupVinForExtension(vin, baseUrl);

  if (!data) {
    return NextResponse.json({ error: "VIN not found or invalid" }, { status: 404 });
  }

  return NextResponse.json(data);
}
