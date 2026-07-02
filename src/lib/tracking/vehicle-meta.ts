import type { TrackPayload } from "./types";

export interface VehicleMeta {
  make?: string;
  model?: string;
  year?: number;
  price?: number;
  trim?: string;
  url?: string;
}

export function mergeVehicleMeta(payload: TrackPayload): VehicleMeta {
  const fromMetadata = extractFromMetadata(payload.metadata);
  const merged: VehicleMeta = {
    url: payload.url,
    make: payload.make ?? fromMetadata.make,
    model: payload.model ?? fromMetadata.model,
    year: payload.year ?? fromMetadata.year,
    price: payload.price ?? fromMetadata.price,
    trim: fromMetadata.trim,
  };

  if (payload.url && !merged.year && !merged.make) {
    const fromTitle = parseTitle(fromMetadata.page_title as string | undefined);
    Object.assign(merged, pickDefined(fromTitle, merged));
  }

  return merged;
}

function extractFromMetadata(
  metadata?: Record<string, unknown>
): Partial<VehicleMeta> & { page_title?: string } {
  if (!metadata) return {};

  const vehicle =
    metadata.vehicle && typeof metadata.vehicle === "object"
      ? (metadata.vehicle as Record<string, unknown>)
      : metadata;

  return {
    make: str(vehicle.make),
    model: str(vehicle.model),
    year: num(vehicle.year),
    price: num(vehicle.price),
    trim: str(vehicle.trim),
    page_title: str(metadata.page_title ?? metadata.title),
  };
}

function parseTitle(title?: string): Partial<VehicleMeta> {
  if (!title) return {};

  const match = title.match(
    /^(20\d{2})\s+([A-Za-z][\w-]*)\s+([A-Za-z][\w-]*)/
  );
  if (!match) return {};

  return {
    year: Number(match[1]),
    make: match[2],
    model: match[3],
  };
}

function pickDefined(
  source: Partial<VehicleMeta>,
  existing: VehicleMeta
): Partial<VehicleMeta> {
  const result: Partial<VehicleMeta> = {};
  if (source.make != null && existing.make == null) result.make = source.make;
  if (source.model != null && existing.model == null) result.model = source.model;
  if (source.year != null && existing.year == null) result.year = source.year;
  if (source.price != null && existing.price == null) result.price = source.price;
  if (source.trim != null && existing.trim == null) result.trim = source.trim;
  return result;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function num(value: unknown): number | undefined {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^0-9.]/g, ""));
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  return undefined;
}
