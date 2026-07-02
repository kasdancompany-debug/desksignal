import { dealershipSettings } from "@/lib/placeholder-data";
import type { MorningBriefing } from "./types";

export type { MorningBriefing, MorningBriefingStats } from "./types";
export {
  formatBriefingSms,
  formatBriefingEmail,
  formatBriefingEmailSubject,
} from "./format";

/** Yesterday's digest — demo data aligned with Lone Star Motors inventory signals. */
export function getMorningBriefing(
  recipientName = "Rob"
): MorningBriefing {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const reportDate = yesterday.toISOString().slice(0, 10);

  return {
    reportDate,
    recipientName,
    dealershipName: dealershipSettings.name,
    stats: {
      visitors: 237,
      vehicleDetailViews: 41,
      hotShoppers: 12,
      financeLeads: 4,
      formStarts: 3,
    },
    topVehicle: {
      label: "2023 Rogue SV",
      vehicleId: "veh_rogue_2023_sv",
      momentumPct: 24,
    },
    coolingVehicle: {
      label: "2022 Frontier",
      vehicleId: "veh_frontier_2022",
      momentumPct: -18,
    },
    recommendation: {
      text: "Promote Rogue in Facebook campaign.",
      channel: "Facebook",
      vehicleLabel: "2023 Rogue SV",
    },
  };
}
