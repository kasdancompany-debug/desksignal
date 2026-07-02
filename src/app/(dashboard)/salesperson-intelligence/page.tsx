import { getSalespersonIntelligence } from "@/lib/salesperson-intelligence";
import { SalespersonIntelligenceClient } from "@/components/salesperson-intelligence/salesperson-intelligence-client";

export const metadata = {
  title: "Salesperson Intelligence",
};

export default function SalespersonIntelligencePage() {
  const data = getSalespersonIntelligence(30);

  return <SalespersonIntelligenceClient data={data} />;
}
