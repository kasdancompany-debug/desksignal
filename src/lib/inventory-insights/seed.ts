interface VehicleInventorySeed {
  daysInStock: number;
  marketPrice: number;
  trafficMomentumPct: number;
  leadScoreMomentumPct: number;
  baseLeadScore: number;
}

export const INVENTORY_SEED: Record<string, VehicleInventorySeed> = {
  veh_001: {
    daysInStock: 14,
    marketPrice: 29100,
    trafficMomentumPct: 22,
    leadScoreMomentumPct: 18,
    baseLeadScore: 72,
  },
  veh_002: {
    daysInStock: 21,
    marketPrice: 27800,
    trafficMomentumPct: 9,
    leadScoreMomentumPct: 6,
    baseLeadScore: 58,
  },
  veh_003: {
    daysInStock: 11,
    marketPrice: 42500,
    trafficMomentumPct: 16,
    leadScoreMomentumPct: 12,
    baseLeadScore: 68,
  },
  veh_004: {
    daysInStock: 47,
    marketPrice: 31200,
    trafficMomentumPct: -8,
    leadScoreMomentumPct: -5,
    baseLeadScore: 44,
  },
  veh_005: {
    daysInStock: 68,
    marketPrice: 36900,
    trafficMomentumPct: -21,
    leadScoreMomentumPct: -14,
    baseLeadScore: 38,
  },
  veh_006: {
    daysInStock: 54,
    marketPrice: 38800,
    trafficMomentumPct: -26,
    leadScoreMomentumPct: -18,
    baseLeadScore: 32,
  },
};

export function defaultSeed(vehicleId: string): VehicleInventorySeed {
  const hash = vehicleId.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  return {
    daysInStock: 20 + (hash % 30),
    marketPrice: 28000 + (hash % 15000),
    trafficMomentumPct: (hash % 40) - 20,
    leadScoreMomentumPct: (hash % 30) - 15,
    baseLeadScore: 40 + (hash % 35),
  };
}
