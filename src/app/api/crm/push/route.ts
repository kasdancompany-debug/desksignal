import { NextRequest, NextResponse } from "next/server";
import { pushCrmLeads } from "@/lib/crm/push";
import type { CrmExportFormat, CrmPushRequest } from "@/lib/crm/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    let body: CrmPushRequest;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const format = body.format;
    if (!format || !["csv", "adf", "webhook"].includes(format)) {
      return NextResponse.json(
        { error: "format must be csv, adf, or webhook" },
        { status: 400 }
      );
    }

    const result = await pushCrmLeads(format as CrmExportFormat, body.webhookUrl);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    if (format === "csv" && result.content) {
      return new NextResponse(result.content, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${result.filename}"`,
          "X-Lead-Count": String(result.leadCount),
        },
      });
    }

    if (format === "adf" && result.content) {
      return new NextResponse(result.content, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Content-Disposition": `attachment; filename="${result.filename}"`,
          "X-Lead-Count": String(result.leadCount),
        },
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[crm/push]", error);
    return NextResponse.json({ error: "CRM push failed" }, { status: 500 });
  }
}

export async function GET() {
  const { collectHotLeads } = await import("@/lib/crm/collect-leads");
  const leads = await collectHotLeads();

  return NextResponse.json({
    leadCount: leads.length,
    leads: leads.map((lead) => ({
      id: lead.id,
      visitorId: lead.visitorId,
      vehicleOfInterest: lead.vehicleOfInterest,
      vin: lead.vin,
      leadScore: lead.leadScore,
      leadTier: lead.leadTier,
    })),
  });
}
