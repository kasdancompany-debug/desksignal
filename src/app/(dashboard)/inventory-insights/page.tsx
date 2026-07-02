import { getInventoryInsights } from "@/lib/inventory-insights";
import { InventoryInsightsClient } from "@/components/inventory-insights/inventory-insights-client";

export const metadata = {
  title: "Inventory Insights",
};

export default function InventoryInsightsPage() {
  const data = getInventoryInsights();

  return <InventoryInsightsClient data={data} />;
}
