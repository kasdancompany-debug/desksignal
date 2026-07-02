import { getDefaultSiteId } from "./config";

export type PixelEventSource = "live" | "test";

export interface PixelDebugEvent {
  id: string;
  siteId: string;
  eventType: string;
  url?: string;
  vin?: string;
  visitorKey?: string;
  metadata?: Record<string, unknown>;
  receivedAt: string;
  source: PixelEventSource;
}

const MAX_EVENTS = 100;
const events: PixelDebugEvent[] = [];

function seedDemoEvents() {
  const siteId = getDefaultSiteId();
  const now = Date.now();

  const seeds: Omit<PixelDebugEvent, "id">[] = [
    {
      siteId,
      eventType: "page_view",
      url: "https://www.lonestarmotors.com/inventory",
      receivedAt: new Date(now - 4 * 60_000).toISOString(),
      source: "live",
      metadata: { title: "Inventory | Lone Star Motors" },
    },
    {
      siteId,
      eventType: "vin_view",
      url: "https://www.lonestarmotors.com/inventory/honda-accord-sport-2024",
      vin: "1HGBH41JXMN109186",
      receivedAt: new Date(now - 3 * 60_000).toISOString(),
      source: "live",
      metadata: { make: "Honda", model: "Accord", year: 2024 },
    },
    {
      siteId,
      eventType: "finance_click",
      url: "https://www.lonestarmotors.com/inventory/honda-accord-sport-2024",
      receivedAt: new Date(now - 2 * 60_000).toISOString(),
      source: "live",
      metadata: { trigger: "button_click", label: "Get Pre-Approved" },
    },
  ];

  for (const seed of seeds) {
    events.push({ ...seed, id: `evt_seed_${events.length}` });
  }
}

seedDemoEvents();

export function recordPixelEvent(
  event: Omit<PixelDebugEvent, "id" | "receivedAt"> & {
    receivedAt?: string;
  }
): PixelDebugEvent {
  const entry: PixelDebugEvent = {
    ...event,
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    receivedAt: event.receivedAt ?? new Date().toISOString(),
  };

  events.unshift(entry);
  if (events.length > MAX_EVENTS) {
    events.length = MAX_EVENTS;
  }

  return entry;
}

export function getRecentPixelEvents(
  siteId: string,
  limit = 25
): PixelDebugEvent[] {
  return events.filter((e) => e.siteId === siteId).slice(0, limit);
}

export function getLastLiveEventAt(siteId: string): string | null {
  const live = events.find((e) => e.siteId === siteId && e.source === "live");
  return live?.receivedAt ?? null;
}
