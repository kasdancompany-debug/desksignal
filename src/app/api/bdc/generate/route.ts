import { NextRequest, NextResponse } from "next/server";
import { generateBdcCopy } from "@/lib/bdc-assistant/generate";
import type { BdcAssistantInput } from "@/lib/bdc-assistant/types";
import type { LeadScore } from "@/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body?.vehicleLabel || body.leadScore == null) {
      return NextResponse.json(
        { error: "vehicleLabel and leadScore are required" },
        { status: 400 }
      );
    }

    const input: BdcAssistantInput = {
      vehicleLabel: String(body.vehicleLabel),
      year: body.year,
      make: body.make,
      model: body.model,
      trim: body.trim,
      price: body.price,
      stockNumber: body.stockNumber,
      leadScore: Number(body.leadScore),
      leadTier: (body.leadTier ?? "warm") as LeadScore,
      source: String(body.source ?? "Website"),
      previousInteractions: String(body.previousInteractions ?? ""),
      dealershipName: body.dealershipName,
      salespersonName: body.salespersonName,
    };

    const output = generateBdcCopy(input);
    return NextResponse.json(output);
  } catch (error) {
    console.error("[bdc/generate]", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
