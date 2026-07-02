import { NextResponse } from "next/server";
import { generateDealershipConsultation } from "@/lib/dealership-consultant";

export const runtime = "nodejs";

export async function GET() {
  const consultation = generateDealershipConsultation();
  return NextResponse.json(consultation);
}
