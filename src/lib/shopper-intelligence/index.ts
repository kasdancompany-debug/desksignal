import {
  buildFleetTrend,
  buildVehicleIntelligence,
} from "./metrics";
import type {
  ShopperIntelligenceDashboard,
  TrendPeriod,
  VehicleIntelligence,
} from "./types";

function pickTop(
  vehicles: VehicleIntelligence[],
  count: number
): VehicleIntelligence[] {
  return vehicles.slice(0, count);
}

function pickBottom(
  vehicles: VehicleIntelligence[],
  count: number
): VehicleIntelligence[] {
  return [...vehicles].sort((a, b) => a.hotInventoryScore - b.hotInventoryScore).slice(0, count);
}

function pickMomentum(
  vehicles: VehicleIntelligence[],
  direction: "up" | "down",
  count: number
): VehicleIntelligence[] {
  const filtered =
    direction === "up"
      ? vehicles.filter((v) => v.momentumPct > 0)
      : vehicles.filter((v) => v.momentumPct < 0);

  const sorted =
    direction === "up"
      ? [...filtered].sort((a, b) => b.momentumPct - a.momentumPct)
      : [...filtered].sort((a, b) => a.momentumPct - b.momentumPct);

  return sorted.slice(0, count);
}

export function getShopperIntelligence(
  period: TrendPeriod = 30
): ShopperIntelligenceDashboard {
  const vehicles = buildVehicleIntelligence(period);
  const fleetTrend = buildFleetTrend(vehicles, period);

  const totalVdpViews = vehicles.reduce((s, v) => s + v.vdpViews, 0);
  const totalFormSubmissions = vehicles.reduce((s, v) => s + v.formSubmissions, 0);
  const avgHotScore = Math.round(
    vehicles.reduce((s, v) => s + v.hotInventoryScore, 0) / vehicles.length
  );

  return {
    period,
    summary: {
      period,
      totalVehicles: vehicles.length,
      avgHotScore,
      totalVdpViews,
      totalFormSubmissions,
      hotVehicles: vehicles.filter((v) => v.hotInventoryScore >= 60).length,
    },
    vehicles,
    mostWanted: pickTop(vehicles, 4),
    mostIgnored: pickBottom(vehicles, 4),
    gainingMomentum: pickMomentum(vehicles, "up", 4),
    losingMomentum: pickMomentum(vehicles, "down", 4),
    fleetTrend,
  };
}

export function getShopperIntelligenceAllPeriods(): Record<
  TrendPeriod,
  ShopperIntelligenceDashboard
> {
  return {
    7: getShopperIntelligence(7),
    30: getShopperIntelligence(30),
    90: getShopperIntelligence(90),
  };
}
