import { visitorSessions } from "@/lib/placeholder-data";
import { visitorInsightProfiles } from "@/lib/insights/mock-profiles";
import { resolveVisitorContext } from "@/lib/insights/resolve-context";
import type { VisitorSession } from "@/types";
import type { VehicleViewSummary } from "@/lib/insights/types";
import {
  inferSalesActions,
  temperatureFromScore,
} from "./sales-actions";
import type {
  OpportunityFeedData,
  OpportunityFeedItem,
  Salesperson,
} from "./types";

export const salespeople: Salesperson[] = [
  { id: "sp_001", name: "James Chen", initials: "JC" },
  { id: "sp_002", name: "Maria Garcia", initials: "MG" },
  { id: "sp_003", name: "Sarah Williams", initials: "SW" },
  { id: "sp_004", name: "Tyler Brooks", initials: "TB" },
];

const visitorAssignments: Record<string, string> = {
  vis_e9c2a7: "sp_002",
  vis_a8f3c2: "sp_001",
  vis_h2i5d9: "sp_001",
  vis_b2e9d1: "sp_003",
  vis_c7a4f8: "sp_003",
  vis_f3d8b5: "sp_002",
  vis_d1b6e3: "sp_004",
  vis_g6h1c4: "sp_004",
};

function formatVehicle(vehicle: VehicleViewSummary): string {
  const parts = [vehicle.year, vehicle.model, vehicle.trim].filter(Boolean);
  if (parts.length > 0) return parts.join(" ");
  return [vehicle.make, vehicle.model].filter(Boolean).join(" ") || "Unknown";
}

function durationForSession(session: VisitorSession): number {
  const start = new Date(session.startedAt).getTime();
  const end = new Date(session.lastActiveAt).getTime();
  return Math.max(1, Math.round((end - start) / 60_000));
}

function aggregateVisitorSessions(): Map<string, VisitorSession[]> {
  const map = new Map<string, VisitorSession[]>();
  for (const session of visitorSessions) {
    const list = map.get(session.visitorId) ?? [];
    list.push(session);
    map.set(session.visitorId, list);
  }
  return map;
}

function getSalesperson(visitorId: string): Salesperson {
  const id = visitorAssignments[visitorId] ?? "sp_001";
  return salespeople.find((s) => s.id === id) ?? salespeople[0];
}

export async function getOpportunityFeed(): Promise<OpportunityFeedData> {
  const grouped = aggregateVisitorSessions();
  const items: OpportunityFeedItem[] = [];

  for (const [visitorId, sessions] of grouped) {
    const best = [...sessions].sort((a, b) => b.score - a.score)[0];
    const pagesViewed = sessions.reduce((sum, s) => sum + s.pageViews, 0);
    const lastVisitAt = sessions.reduce(
      (latest, s) =>
        new Date(s.lastActiveAt) > new Date(latest) ? s.lastActiveAt : latest,
      sessions[0].lastActiveAt
    );
    const totalSessionMinutes = sessions.reduce(
      (total, s) => total + durationForSession(s),
      0
    );

    const profile = visitorInsightProfiles[visitorId];
    const context = profile ?? (await resolveVisitorContext(visitorId));
    const salesperson = getSalesperson(visitorId);

    const vehiclesViewed =
      context?.vehiclesViewed.map(formatVehicle) ??
      Array.from({ length: best.vehiclesViewed }, (_, i) => `Vehicle ${i + 1}`);

    const visitCount =
      context?.visitCount ?? (best.isReturnVisitor ? 2 : 1);

    const temperature = temperatureFromScore(
      best.leadScore,
      best.score,
      lastVisitAt
    );

    items.push({
      visitorId,
      rank: 0,
      leadScore: best.leadScore,
      score: best.score,
      temperature,
      vehiclesViewed,
      visitCount,
      lastVisitAt,
      sessionDurationMinutes:
        context?.totalEngagementMinutes ?? totalSessionMinutes,
      pagesViewed,
      recommendedActions: inferSalesActions(
        context,
        best.leadScore,
        best.score
      ),
      salespersonId: salesperson.id,
      salespersonName: salesperson.name,
      device: best.device,
      location: best.location,
      source: best.source,
    });
  }

  items.sort((a, b) => b.score - a.score);
  items.forEach((item, index) => {
    item.rank = index + 1;
  });

  return { items, salespeople };
}
