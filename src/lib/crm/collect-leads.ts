import {
  dealershipSettings,
  leadAlerts,
  vehicleViews,
  visitorSessions,
} from "@/lib/placeholder-data";
import { visitorInsightProfiles } from "@/lib/insights/mock-profiles";
import { generateLeadInsight } from "@/lib/insights/generate";
import type { CrmEventEntry, CrmLeadRecord } from "./types";
import type { LeadScore } from "@/types";

const UTM_BY_SOURCE: Record<string, { utmSource: string; utmCampaign: string }> = {
  "Google / Organic": { utmSource: "google", utmCampaign: "organic_search" },
  "Google / CPC": { utmSource: "google", utmCampaign: "inventory_search" },
  "Facebook Ads": { utmSource: "facebook", utmCampaign: "spring_sale" },
  Direct: { utmSource: "direct", utmCampaign: "none" },
  Autotrader: { utmSource: "autotrader", utmCampaign: "listing_feed" },
  "Cars.com": { utmSource: "cars_com", utmCampaign: "listing_feed" },
};

const CONTACT_HINTS: Record<
  string,
  { contactName?: string; contactEmail?: string; contactPhone?: string }
> = {
  vis_e9c2a7: {
    contactName: "Anonymous (form submitted)",
    contactEmail: "lead-e9c2a7@inquiry.local",
  },
};

function isHotTier(tier: LeadScore) {
  return tier === "hot" || tier === "buy_now";
}

function vehicleFromProfile(visitorId: string) {
  const profile = visitorInsightProfiles[visitorId];
  const primary = profile?.vehiclesViewed[0];
  if (!primary) return null;

  const label = [primary.year, primary.make, primary.model, primary.trim]
    .filter(Boolean)
    .join(" ");

  const inventory = primary.vin
    ? vehicleViews.find((v) => v.vin === primary.vin)
    : undefined;

  return {
    vehicleOfInterest: label,
    vin: primary.vin,
    year: primary.year,
    make: primary.make,
    model: primary.model,
    sourceUrl: inventory?.lastUrl,
  };
}

function vehicleFromAlerts(visitorId: string) {
  const alert = leadAlerts.find(
    (a) => a.visitorId === visitorId && a.vehicle
  );
  if (!alert?.vehicle) return null;

  const inventory = vehicleViews.find((v) =>
    alert.vehicle?.includes(v.model)
  );

  return {
    vehicleOfInterest: alert.vehicle,
    vin: inventory?.vin,
    year: inventory?.year,
    make: inventory?.make,
    model: inventory?.model,
    sourceUrl: inventory?.lastUrl,
  };
}

function buildEventsTimeline(visitorId: string): CrmEventEntry[] {
  const profile = visitorInsightProfiles[visitorId];
  const events: CrmEventEntry[] = [];

  if (profile) {
    for (const action of profile.intentActions) {
      for (let i = 0; i < action.count; i++) {
        events.push({
          type: action.eventType,
          timestamp: profile.lastSeenAt,
          description: action.label,
        });
      }
    }
  }

  for (const alert of leadAlerts.filter((a) => a.visitorId === visitorId)) {
    events.push({
      type: alert.type,
      timestamp: alert.createdAt,
      description: alert.title,
    });
  }

  return events
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .slice(-12);
}

export async function collectHotLeads(): Promise<CrmLeadRecord[]> {
  const hotSessions = visitorSessions
    .filter((s) => isHotTier(s.leadScore))
    .sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const leads: CrmLeadRecord[] = [];

  for (const session of hotSessions) {
    if (seen.has(session.visitorId)) continue;
    seen.add(session.visitorId);

    const vehicle =
      vehicleFromProfile(session.visitorId) ??
      vehicleFromAlerts(session.visitorId);

    const utm = UTM_BY_SOURCE[session.source] ?? {
      utmSource: session.source.toLowerCase().replace(/\s+/g, "_"),
      utmCampaign: "unknown",
    };

    const insight = await generateLeadInsight(session.visitorId);
    const alert = leadAlerts.find((a) => a.visitorId === session.visitorId);
    const contact = CONTACT_HINTS[session.visitorId];

    leads.push({
      id: `lead_${session.visitorId}`,
      dealership: dealershipSettings.name,
      visitorId: session.visitorId,
      ...contact,
      vehicleOfInterest:
        vehicle?.vehicleOfInterest ?? `${session.vehiclesViewed} vehicles viewed`,
      vin: vehicle?.vin,
      year: vehicle?.year,
      make: vehicle?.make,
      model: vehicle?.model,
      leadScore: session.score,
      leadTier: session.leadScore,
      summary:
        insight?.summary ??
        alert?.description ??
        `Hot lead with score ${session.score}/100 from ${session.source}.`,
      sourceUrl: vehicle?.sourceUrl ?? dealershipSettings.website,
      utmSource: utm.utmSource,
      utmCampaign: utm.utmCampaign,
      eventsTimeline: buildEventsTimeline(session.visitorId),
    });
  }

  return leads;
}
