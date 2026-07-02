import { getVehicleDetail, vehicleViews } from "@/lib/placeholder-data";
import type {
  TrendPeriod,
  VehicleEngagementMetrics,
  VehicleIntelligence,
  VehicleTrendPoint,
} from "./types";

/** Per-vehicle engagement profile (30-day baseline). Scales for 7/90-day windows. */
const VEHICLE_PROFILES: Record<
  string,
  Omit<VehicleEngagementMetrics, "vdpViews" | "uniqueVisitors"> & {
    vdpViews30: number;
    uniqueVisitors30: number;
    momentumPct: number;
  }
> = {
  veh_001: {
    vdpViews30: 412,
    uniqueVisitors30: 186,
    returningVisitors: 68,
    financeClicks: 47,
    tradeClicks: 22,
    formStarts: 38,
    formSubmissions: 14,
    avgLeadScore: 72,
    momentumPct: 24,
  },
  veh_003: {
    vdpViews30: 378,
    uniqueVisitors30: 164,
    returningVisitors: 54,
    financeClicks: 52,
    tradeClicks: 31,
    formStarts: 44,
    formSubmissions: 18,
    avgLeadScore: 68,
    momentumPct: 18,
  },
  veh_002: {
    vdpViews30: 341,
    uniqueVisitors30: 152,
    returningVisitors: 41,
    financeClicks: 28,
    tradeClicks: 19,
    formStarts: 31,
    formSubmissions: 11,
    avgLeadScore: 58,
    momentumPct: 8,
  },
  veh_004: {
    vdpViews30: 198,
    uniqueVisitors30: 94,
    returningVisitors: 22,
    financeClicks: 14,
    tradeClicks: 9,
    formStarts: 16,
    formSubmissions: 4,
    avgLeadScore: 44,
    momentumPct: -6,
  },
  veh_005: {
    vdpViews30: 156,
    uniqueVisitors30: 78,
    returningVisitors: 18,
    financeClicks: 11,
    tradeClicks: 6,
    formStarts: 12,
    formSubmissions: 3,
    avgLeadScore: 41,
    momentumPct: -19,
  },
  veh_006: {
    vdpViews30: 89,
    uniqueVisitors30: 52,
    returningVisitors: 9,
    financeClicks: 5,
    tradeClicks: 3,
    formStarts: 7,
    formSubmissions: 1,
    avgLeadScore: 32,
    momentumPct: -28,
  },
};

const HOT_SCORE_WEIGHTS = {
  vdpViews: 0.12,
  uniqueVisitors: 0.12,
  returningVisitors: 0.1,
  financeClicks: 0.12,
  tradeClicks: 0.08,
  formStarts: 0.14,
  formSubmissions: 0.18,
  avgLeadScore: 0.14,
} as const;

function scaleForPeriod(value: number, period: TrendPeriod): number {
  if (period === 7) return Math.round(value * (7 / 30));
  if (period === 90) return Math.round(value * (90 / 30));
  return value;
}

export function metricsForPeriod(
  vehicleId: string,
  period: TrendPeriod
): VehicleEngagementMetrics & { momentumPct: number } {
  const vehicle = vehicleViews.find((v) => v.id === vehicleId);
  const profile = VEHICLE_PROFILES[vehicleId];

  if (!vehicle || !profile) {
    const detail = getVehicleDetail(vehicleId);
    const base = detail ?? vehicleViews[0];
    return {
      vdpViews: scaleForPeriod(base.views, period),
      uniqueVisitors: scaleForPeriod(base.uniqueVisitors, period),
      returningVisitors: scaleForPeriod(
        Math.round(base.uniqueVisitors * 0.3),
        period
      ),
      financeClicks: scaleForPeriod(Math.round(base.formStarts * 1.2), period),
      tradeClicks: scaleForPeriod(Math.round(base.formStarts * 0.5), period),
      formStarts: scaleForPeriod(base.formStarts, period),
      formSubmissions: scaleForPeriod(Math.round(base.formStarts * 0.35), period),
      avgLeadScore: 45,
      momentumPct: 0,
    };
  }

  return {
    vdpViews: scaleForPeriod(profile.vdpViews30, period),
    uniqueVisitors: scaleForPeriod(profile.uniqueVisitors30, period),
    returningVisitors: scaleForPeriod(profile.returningVisitors, period),
    financeClicks: scaleForPeriod(profile.financeClicks, period),
    tradeClicks: scaleForPeriod(profile.tradeClicks, period),
    formStarts: scaleForPeriod(profile.formStarts, period),
    formSubmissions: scaleForPeriod(profile.formSubmissions, period),
    avgLeadScore: profile.avgLeadScore,
    momentumPct: profile.momentumPct,
  };
}

function normalize(values: number[]): number[] {
  const max = Math.max(...values, 1);
  return values.map((v) => v / max);
}

export function calculateHotInventoryScore(
  metrics: VehicleEngagementMetrics,
  normalized: Record<keyof typeof HOT_SCORE_WEIGHTS, number>
): number {
  let score = 0;
  for (const key of Object.keys(HOT_SCORE_WEIGHTS) as Array<
    keyof typeof HOT_SCORE_WEIGHTS
  >) {
    const weight = HOT_SCORE_WEIGHTS[key];
    const value =
      key === "avgLeadScore"
        ? metrics.avgLeadScore / 100
        : normalized[key];
    score += value * weight;
  }
  return Math.round(Math.min(100, Math.max(0, score * 100)));
}

function buildTrendSeries(
  vehicleId: string,
  period: TrendPeriod,
  hotScore: number,
  momentumPct: number
): VehicleTrendPoint[] {
  const points: VehicleTrendPoint[] = [];
  const days = period;
  const baseDaily = metricsForPeriod(vehicleId, period).vdpViews / days;

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const label =
      period <= 7
        ? date.toLocaleDateString("en-US", { weekday: "short" })
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const progress = (days - i) / days;
    const momentumFactor = 1 + (momentumPct / 100) * (progress - 0.5);
    const wave = 0.85 + 0.15 * Math.sin(i * 0.9 + vehicleId.length);

    points.push({
      date: label,
      vdpViews: Math.max(1, Math.round(baseDaily * momentumFactor * wave)),
      hotInventoryScore: Math.max(
        5,
        Math.round(hotScore * (0.72 + 0.28 * progress) + (i % 3) * 2)
      ),
    });
  }

  return points;
}

export function buildVehicleIntelligence(
  period: TrendPeriod
): VehicleIntelligence[] {
  const raw = vehicleViews.map((vehicle) => {
    const metrics = metricsForPeriod(vehicle.id, period);
    return { vehicle, metrics };
  });

  const normalized = {
    vdpViews: normalize(raw.map((r) => r.metrics.vdpViews)),
    uniqueVisitors: normalize(raw.map((r) => r.metrics.uniqueVisitors)),
    returningVisitors: normalize(raw.map((r) => r.metrics.returningVisitors)),
    financeClicks: normalize(raw.map((r) => r.metrics.financeClicks)),
    tradeClicks: normalize(raw.map((r) => r.metrics.tradeClicks)),
    formStarts: normalize(raw.map((r) => r.metrics.formStarts)),
    formSubmissions: normalize(raw.map((r) => r.metrics.formSubmissions)),
    avgLeadScore: normalize(raw.map((r) => r.metrics.avgLeadScore)),
  };

  const scored = raw.map(({ vehicle, metrics }, index) => {
    const normRow = {
      vdpViews: normalized.vdpViews[index],
      uniqueVisitors: normalized.uniqueVisitors[index],
      returningVisitors: normalized.returningVisitors[index],
      financeClicks: normalized.financeClicks[index],
      tradeClicks: normalized.tradeClicks[index],
      formStarts: normalized.formStarts[index],
      formSubmissions: normalized.formSubmissions[index],
      avgLeadScore: normalized.avgLeadScore[index],
    };

    const hotInventoryScore = calculateHotInventoryScore(metrics, normRow);

    return {
      id: vehicle.id,
      vin: vehicle.vin,
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      trim: vehicle.trim,
      stockNumber: vehicle.stockNumber,
      price: vehicle.price,
      ...metrics,
      hotInventoryScore,
      momentumPct: metrics.momentumPct,
      trend: buildTrendSeries(
        vehicle.id,
        period,
        hotInventoryScore,
        metrics.momentumPct
      ),
      rank: 0,
    } satisfies VehicleIntelligence;
  });

  scored.sort((a, b) => b.hotInventoryScore - a.hotInventoryScore);
  scored.forEach((v, i) => {
    v.rank = i + 1;
  });

  return scored;
}

export function buildFleetTrend(
  vehicles: VehicleIntelligence[],
  period: TrendPeriod
): VehicleTrendPoint[] {
  const days = period;
  const points: VehicleTrendPoint[] = [];

  for (let i = 0; i < days; i++) {
    const vdpViews = vehicles.reduce(
      (sum, v) => sum + (v.trend[i]?.vdpViews ?? 0),
      0
    );
    const hotInventoryScore = Math.round(
      vehicles.reduce((sum, v) => sum + (v.trend[i]?.hotInventoryScore ?? 0), 0) /
        Math.max(vehicles.length, 1)
    );

    points.push({
      date: vehicles[0]?.trend[i]?.date ?? `Day ${i + 1}`,
      vdpViews,
      hotInventoryScore,
    });
  }

  return points;
}
