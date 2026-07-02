import { vehicleViews } from "@/lib/placeholder-data";
import { BdcAssistantClient } from "@/components/bdc/bdc-assistant-client";

export const metadata = {
  title: "AI BDC Assistant",
};

const defaultInteractions =
  "Viewed 2022 Rogue SV, 2023 Rogue SV, and 2023 Rogue Platinum — 5 visits, 17 minutes on site, finance page clicked";

export default function BdcAssistantPage() {
  const vehicles = vehicleViews.map((v) => ({
    id: v.id,
    year: v.year,
    make: v.make,
    model: v.model,
    trim: v.trim,
    stockNumber: v.stockNumber,
    price: v.price,
  }));

  return (
    <BdcAssistantClient
      vehicles={vehicles}
      defaultInteractions={defaultInteractions}
    />
  );
}
