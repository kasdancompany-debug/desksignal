import { getMorningBriefing } from "@/lib/morning-briefing";
import { MorningBriefingClient } from "@/components/morning-briefing/morning-briefing-client";

export const metadata = {
  title: "Morning Briefing",
};

export default function MorningBriefingPage() {
  const briefing = getMorningBriefing("Rob");

  return <MorningBriefingClient initialBriefing={briefing} />;
}
