interface RawSalespersonStats {
  id: string;
  leadsAssigned: number;
  avgResponseTimeMinutes: number;
  appointmentsSet: number;
  appointmentsShown: number;
  vehiclesSold: number;
}

/** 30-day performance baseline per rep */
export const SALESPERSON_STATS: RawSalespersonStats[] = [
  {
    id: "sp_001",
    leadsAssigned: 52,
    avgResponseTimeMinutes: 7,
    appointmentsSet: 22,
    appointmentsShown: 18,
    vehiclesSold: 14,
  },
  {
    id: "sp_002",
    leadsAssigned: 44,
    avgResponseTimeMinutes: 3,
    appointmentsSet: 19,
    appointmentsShown: 16,
    vehiclesSold: 13,
  },
  {
    id: "sp_003",
    leadsAssigned: 41,
    avgResponseTimeMinutes: 16,
    appointmentsSet: 15,
    appointmentsShown: 11,
    vehiclesSold: 7,
  },
  {
    id: "sp_004",
    leadsAssigned: 36,
    avgResponseTimeMinutes: 28,
    appointmentsSet: 8,
    appointmentsShown: 5,
    vehiclesSold: 2,
  },
];

export function calculatePerformanceScore(input: {
  vehiclesSold: number;
  appointmentsShown: number;
  appointmentsSet: number;
  closingRate: number;
  avgResponseTimeMinutes: number;
  showRate: number;
}): number {
  const responseBonus = Math.max(0, 20 - input.avgResponseTimeMinutes);
  return Math.round(
    input.vehiclesSold * 10 +
      input.appointmentsShown * 3 +
      input.appointmentsSet * 1 +
      input.closingRate * 1.5 +
      input.showRate * 0.5 +
      responseBonus
  );
}
