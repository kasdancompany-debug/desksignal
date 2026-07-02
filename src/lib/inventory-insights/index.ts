import { vehicleViews } from "@/lib/placeholder-data";
import { buildVehicleInsight } from "./recommendations";
import type { InventoryInsightsDashboard } from "./types";

export function getInventoryInsights(): InventoryInsightsDashboard {
  const vehicles = vehicleViews
    .map(buildVehicleInsight)
    .sort((a, b) => b.interestScore - a.interestScore);

  const avgDaysInStock = Math.round(
    vehicles.reduce((s, v) => s + v.daysInStock, 0) / vehicles.length
  );
  const avgInterestScore = Math.round(
    vehicles.reduce((s, v) => s + v.interestScore, 0) / vehicles.length
  );
  const actionRequired = vehicles.filter((v) =>
    v.recommendations.some((r) => r.priority === "high")
  ).length;

  return {
    totalVehicles: vehicles.length,
    avgDaysInStock,
    avgInterestScore,
    actionRequired,
    vehicles,
  };
}
