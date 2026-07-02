import type { ExtensionSettings, ExtensionVinPayload } from "./types";
import {
  generateFollowUpCopies,
  type FollowUpCopies,
} from "./follow-up-copy";

export async function fetchVinIntelligence(
  vin: string,
  settings: ExtensionSettings
): Promise<ExtensionVinPayload> {
  const base = settings.apiBaseUrl.replace(/\/$/, "");
  const url = `${base}/api/extension/vin/${encodeURIComponent(vin)}?baseUrl=${encodeURIComponent(base)}`;

  const response = await fetch(url, {
    headers: { "X-API-Key": settings.apiKey },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      (body as { error?: string }).error ?? `Request failed (${response.status})`
    );
  }

  return response.json();
}

export function buildFollowUpCopies(
  data: ExtensionVinPayload,
  pageUrl?: string
): FollowUpCopies {
  return generateFollowUpCopies({
    year: data.vehicle?.year,
    make: data.vehicle?.make,
    model: data.vehicle?.model,
    trim: data.vehicle?.trim,
    price: data.vehicle?.price,
    vin: data.vin,
    url: data.vehicle?.url ?? pageUrl,
    stockNumber: data.vehicle?.stockNumber,
    recommendedAction: data.recommendedFollowUp,
    dealershipName: "Lone Star Motors",
  });
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function tierClass(tier: string): string {
  if (tier === "buy_now") return "badge buy_now";
  if (tier === "hot") return "badge hot";
  if (tier === "warm") return "badge warm";
  return "badge cold";
}

export function panelTierClass(tier: string): string {
  if (tier === "buy_now") return "sd-badge buy_now";
  if (tier === "hot") return "sd-badge hot";
  if (tier === "warm") return "sd-badge warm";
  return "sd-badge cold";
}
