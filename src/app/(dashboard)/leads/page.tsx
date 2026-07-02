import { getCrmLeads, getLeadSources } from "@/lib/leads";
import { usesSampleData } from "@/lib/config";
import { LeadsClient } from "@/components/leads/leads-client";

export const metadata = {
  title: "Leads",
};

export default function LeadsPage() {
  const leads = getCrmLeads();
  const sources = getLeadSources(leads);

  return (
    <LeadsClient
      leads={leads}
      sources={sources}
      usesSampleData={usesSampleData}
    />
  );
}
