import { generateDealershipConsultation } from "@/lib/dealership-consultant";
import { ConsultantClient } from "@/components/dealership-consultant/consultant-client";

export const metadata = {
  title: "AI Dealership Consultant",
};

export default function AiConsultantPage() {
  const consultation = generateDealershipConsultation();

  return <ConsultantClient initialConsultation={consultation} />;
}
