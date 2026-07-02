import { getVehicleDetail, vehicleViews } from "@/lib/placeholder-data";
import { generateVinInsight } from "@/lib/insights/generate";
import { tierLabel } from "@/lib/scoring/engine";
import type { LeadScore } from "@/types";
import { sanitizeVin } from "@/lib/tracking/vin";

export interface ExtensionSessionSummary {
  visitorId: string;
  score: number;
  tier: LeadScore;
  tierLabel: string;
  lastActiveAt: string;
  pageViews: number;
  device: string;
  source: string;
  isReturnVisitor: boolean;
}

export interface ExtensionVinPayload {
  vin: string;
  vehicleId: string | null;
  vehicle: {
    year: number;
    make: string;
    model: string;
    trim: string;
    stockNumber: string;
    price?: number;
    url?: string;
  } | null;
  totalViews: number;
  hotShoppers: number;
  recentSessions: ExtensionSessionSummary[];
  topLeadScore: number;
  topLeadTier: LeadScore;
  topLeadTierLabel: string;
  marketingSource: string;
  recommendedFollowUp: string;
  followUpMessage: string;
  dashboardUrl: string;
  aiSummary?: string;
}

export async function lookupVinForExtension(
  vin: string,
  baseUrl: string
): Promise<ExtensionVinPayload | null> {
  const normalized = sanitizeVin(vin);
  if (!normalized) return null;

  const vehicle = vehicleViews.find((v) => v.vin === normalized);
  if (!vehicle) return null;

  const detail = getVehicleDetail(vehicle.id);
  const insight = await generateVinInsight(normalized);

  const hotSessions =
    detail?.sessions
      .map((session) => {
        const lead = detail.visitorLeads.find(
          (l) => l.visitorId === session.visitorId
        );
        return {
          visitorId: session.visitorId,
          score: lead?.score ?? 0,
          tier: lead?.leadScore ?? ("cold" as LeadScore),
          tierLabel: tierLabel(lead?.leadScore ?? "cold"),
          lastActiveAt: session.lastActiveAt,
          pageViews: session.pageViews,
          device: session.device,
          source: session.source,
          isReturnVisitor: session.isReturnVisitor,
        };
      })
      .filter((s) => s.tier === "hot" || s.tier === "buy_now")
      .sort((a, b) => b.score - a.score) ?? [];

  const recentSessions = (detail?.sessions ?? [])
    .slice(0, 5)
    .map((session) => {
      const lead = detail?.visitorLeads.find(
        (l) => l.visitorId === session.visitorId
      );
      return {
        visitorId: session.visitorId,
        score: lead?.score ?? 0,
        tier: lead?.leadScore ?? ("cold" as LeadScore),
        tierLabel: tierLabel(lead?.leadScore ?? "cold"),
        lastActiveAt: session.lastActiveAt,
        pageViews: session.pageViews,
        device: session.device,
        source: session.source,
        isReturnVisitor: session.isReturnVisitor,
      };
    });

  const topLead = detail?.visitorLeads[0];
  const marketingSource = resolveTopMarketingSource(detail?.sessions ?? []);
  const vehicleLabel = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`;
  const recommendedFollowUp =
    insight?.recommendedAction ??
    topLead?.recommendedAction ??
    "Review shopper activity and follow up on high-intent signals.";

  const followUpMessage = buildFollowUpMessage(
    vehicleLabel,
    vehicle.vin,
    topLead?.score ?? 0,
    recommendedFollowUp,
    insight?.summary
  );

  return {
    vin: normalized,
    vehicleId: vehicle.id,
    vehicle: {
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      trim: vehicle.trim,
      stockNumber: vehicle.stockNumber,
      price: vehicle.price,
      url: vehicle.lastUrl ?? pageUrlFallback(baseUrl, vehicle.id),
    },
    totalViews: vehicle.views,
    hotShoppers: detail?.hotVisitors ?? hotSessions.length,
    recentSessions,
    topLeadScore: topLead?.score ?? 0,
    topLeadTier: topLead?.leadScore ?? "cold",
    topLeadTierLabel: tierLabel(topLead?.leadScore ?? "cold"),
    marketingSource,
    recommendedFollowUp,
    followUpMessage,
    dashboardUrl: `${baseUrl.replace(/\/$/, "")}/vehicles/${vehicle.id}`,
    aiSummary: insight?.summary,
  };
}

function buildFollowUpMessage(
  vehicleLabel: string,
  vin: string,
  score: number,
  action: string,
  summary?: string
): string {
  const lines = [
    `SignalDesk follow-up — ${vehicleLabel}`,
    `VIN: ${vin}`,
    `Lead score: ${score}/100`,
    "",
  ];

  if (summary) {
    lines.push(summary, "");
  }

  lines.push(`Recommended: ${action}`);
  return lines.join("\n");
}

function pageUrlFallback(baseUrl: string, vehicleId: string): string {
  return `${baseUrl.replace(/\/$/, "")}/vehicles/${vehicleId}`;
}

function resolveTopMarketingSource(
  sessions: Array<{ source: string }>
): string {
  if (sessions.length === 0) return "Direct";

  const counts = new Map<string, number>();
  for (const session of sessions) {
    counts.set(session.source, (counts.get(session.source) ?? 0) + 1);
  }

  let top = "Direct";
  let max = 0;
  for (const [source, count] of counts) {
    if (count > max) {
      max = count;
      top = source;
    }
  }
  return top;
}
