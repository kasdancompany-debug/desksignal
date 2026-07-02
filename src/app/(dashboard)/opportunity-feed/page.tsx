import { getOpportunityFeed } from "@/lib/opportunity-feed";
import { OpportunityFeedClient } from "@/components/opportunity-feed/opportunity-feed-client";

export const metadata = {
  title: "Opportunity Feed",
};

export default async function OpportunityFeedPage() {
  const data = await getOpportunityFeed();

  return <OpportunityFeedClient data={data} />;
}
