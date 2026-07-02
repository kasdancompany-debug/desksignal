import { getLostOpportunityDashboard } from "@/lib/lost-opportunity";
import { LostOpportunityClient } from "@/components/lost-opportunity/lost-opportunity-client";

export const metadata = {
  title: "Lost Opportunity",
};

export default function LostOpportunityPage() {
  const data = getLostOpportunityDashboard();

  return <LostOpportunityClient data={data} />;
}
