import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventType, TrackPayload } from "./types";
import { mergeVehicleMeta, type VehicleMeta } from "./vehicle-meta";

export async function upsertVehicleActivity(
  supabase: SupabaseClient,
  dealershipId: string,
  visitorId: string,
  vin: string,
  payload: TrackPayload,
  eventType: EventType
): Promise<void> {
  const meta = mergeVehicleMeta(payload);

  const { count: priorViews } = await supabase
    .from("events")
    .select("*", { count: "exact", head: true })
    .eq("dealership_id", dealershipId)
    .eq("vin", vin)
    .eq("visitor_id", visitorId);

  const { data: existing } = await supabase
    .from("vehicles")
    .select(
      "id, views, unique_visitors, form_starts, click_to_calls, metadata, make, model, year, trim, price"
    )
    .eq("dealership_id", dealershipId)
    .eq("vin", vin)
    .maybeSingle();

  const now = new Date().toISOString();
  const vehicleMetadata = {
    ...((existing?.metadata as Record<string, unknown>) ?? {}),
    last_url: meta.url ?? payload.url,
    last_event_type: eventType,
  };

  const isNewUniqueVisitor = (priorViews ?? 0) === 1;

  if (existing) {
    const updates: Record<string, unknown> = {
      views: existing.views + 1,
      last_viewed_at: now,
      metadata: vehicleMetadata,
      ...definedVehicleFields(meta, existing),
    };

    if (isNewUniqueVisitor) {
      updates.unique_visitors = existing.unique_visitors + 1;
    }

    if (eventType === "form_start") {
      updates.form_starts = existing.form_starts + 1;
    }
    if (eventType === "click_to_call") {
      updates.click_to_calls = existing.click_to_calls + 1;
    }

    await supabase.from("vehicles").update(updates).eq("id", existing.id);
    return;
  }

  await supabase.from("vehicles").insert({
    dealership_id: dealershipId,
    vin,
    make: meta.make,
    model: meta.model,
    year: meta.year,
    trim: meta.trim,
    price: meta.price,
    views: 1,
    unique_visitors: 1,
    form_starts: eventType === "form_start" ? 1 : 0,
    click_to_calls: eventType === "click_to_call" ? 1 : 0,
    last_viewed_at: now,
    metadata: vehicleMetadata,
  });
}

function definedVehicleFields(
  meta: VehicleMeta,
  existing: {
    make: string | null;
    model: string | null;
    year: number | null;
    trim: string | null;
    price: number | null;
  }
) {
  const updates: Record<string, string | number> = {};
  if (meta.make && !existing.make) updates.make = meta.make;
  if (meta.model && !existing.model) updates.model = meta.model;
  if (meta.year && !existing.year) updates.year = meta.year;
  if (meta.trim && !existing.trim) updates.trim = meta.trim;
  if (meta.price && !existing.price) updates.price = meta.price;
  return updates;
}
