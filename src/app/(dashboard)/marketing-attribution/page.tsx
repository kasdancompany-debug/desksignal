import { getMarketingAttribution } from "@/lib/marketing-attribution";
import { MarketingAttributionClient } from "@/components/marketing-attribution/marketing-attribution-client";

export const metadata = {
  title: "Marketing Attribution",
};

export default function MarketingAttributionPage() {
  const data = getMarketingAttribution(30);

  return <MarketingAttributionClient data={data} />;
}
