import type { SupabaseClient } from "@supabase/supabase-js";
import type { ResolvedSite } from "./types";

export async function resolveSite(
  supabase: SupabaseClient,
  siteId: string
): Promise<ResolvedSite | null> {
  const { data: trackedSite } = await supabase
    .from("tracked_sites")
    .select("id, dealership_id, domain")
    .eq("pixel_id", siteId)
    .eq("is_active", true)
    .maybeSingle();

  if (trackedSite) {
    return {
      dealership_id: trackedSite.dealership_id,
      tracked_site_id: trackedSite.id,
      domain: trackedSite.domain,
    };
  }

  const { data: dealership } = await supabase
    .from("dealerships")
    .select("id, website")
    .eq("pixel_id", siteId)
    .maybeSingle();

  if (!dealership) return null;

  let domain: string | null = null;
  if (dealership.website) {
    try {
      domain = new URL(dealership.website).hostname;
    } catch {
      domain = dealership.website;
    }
  }

  return {
    dealership_id: dealership.id,
    tracked_site_id: null,
    domain,
  };
}

export function originMatchesDomain(
  origin: string | null,
  domain: string | null
): boolean {
  if (!origin || !domain) return true;

  try {
    const host = new URL(origin).hostname.toLowerCase();
    const expected = domain.toLowerCase().replace(/^www\./, "");
    const normalized = host.replace(/^www\./, "");
    return normalized === expected || normalized.endsWith(`.${expected}`);
  } catch {
    return true;
  }
}
