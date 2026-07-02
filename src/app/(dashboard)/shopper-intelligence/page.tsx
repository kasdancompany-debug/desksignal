import { getShopperIntelligenceAllPeriods } from "@/lib/shopper-intelligence";
import { ShopperIntelligenceClient } from "@/components/shopper-intelligence/shopper-intelligence-client";

export const metadata = {
  title: "Shopper Intelligence",
};

export default function ShopperIntelligencePage() {
  const dataByPeriod = getShopperIntelligenceAllPeriods();

  return <ShopperIntelligenceClient dataByPeriod={dataByPeriod} />;
}
