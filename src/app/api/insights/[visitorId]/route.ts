import { NextRequest, NextResponse } from "next/server";
import { generateLeadInsight, generateVinInsight } from "@/lib/insights/generate";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ visitorId: string }> }
) {
  const { visitorId } = await params;
  const vin = request.nextUrl.searchParams.get("vin");

  try {
    const insight = vin
      ? await generateVinInsight(vin)
      : await generateLeadInsight(visitorId);

    if (!insight) {
      return NextResponse.json(
        { error: "No insight available for this visitor" },
        { status: 404 }
      );
    }

    return NextResponse.json(insight);
  } catch (error) {
    console.error("[insights]", error);
    return NextResponse.json({ error: "Failed to generate insight" }, { status: 500 });
  }
}
