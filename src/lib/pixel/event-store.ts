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

export function clearPixelDebugEvents(): void {
  events.length = 0;
}

export function getDefaultSiteIdForStore(): string {
  return getDefaultSiteId();
}
