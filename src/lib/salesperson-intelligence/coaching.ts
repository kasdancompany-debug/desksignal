import type { CoachingRecommendation, SalespersonMetrics } from "./types";

const TEAM_AVG_RESPONSE = 13;
const TEAM_AVG_CLOSE = 18;
const TEAM_AVG_SHOW = 72;

export function generateCoaching(
  salespeople: SalespersonMetrics[]
): CoachingRecommendation[] {
  const coaching: CoachingRecommendation[] = [];

  for (const rep of salespeople) {
    if (rep.avgResponseTimeMinutes > TEAM_AVG_RESPONSE) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: rep.avgResponseTimeMinutes > 20 ? "high" : "medium",
        title: "Improve lead response time",
        reasoning: `${rep.name} averages ${rep.avgResponseTimeMinutes} minutes to first contact — ${rep.avgResponseTimeMinutes - TEAM_AVG_RESPONSE} minutes slower than the team. Leads contacted within 5 minutes are 4x more likely to set an appointment.`,
        action:
          "Enable mobile lead alerts and block two 15-minute response windows daily — one mid-morning, one after lunch — dedicated to new lead follow-up.",
      });
    }

    if (rep.showRate < TEAM_AVG_SHOW && rep.appointmentsSet >= 5) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: rep.showRate < 60 ? "high" : "medium",
        title: "Reduce appointment no-shows",
        reasoning: `Show rate is ${rep.showRate}% (${rep.appointmentsShown} of ${rep.appointmentsSet} appointments). Industry benchmark is 70%+. No-shows waste desk time and let hot digital shoppers cool off.`,
        action:
          "Send a confirmation text with a payment estimate the day before, and call to confirm 2 hours prior. Offer a specific time slot instead of open-ended scheduling.",
      });
    }

    if (rep.closingRate < TEAM_AVG_CLOSE && rep.leadsAssigned >= 10) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: rep.closingRate < 12 ? "high" : "medium",
        title: "Strengthen close rate on assigned leads",
        reasoning: `${rep.name} is closing ${rep.closingRate}% of assigned leads (${rep.vehiclesSold} sold from ${rep.leadsAssigned} leads) vs. the team average of ${TEAM_AVG_CLOSE}%. Digital leads arriving with vehicle history need tailored outreach, not generic scripts.`,
        action:
          "Review SignalDesk shopper profiles before each call. Reference specific vehicles viewed and finance pages clicked in your opening message.",
      });
    }

    if (
      rep.appointmentsSet < rep.leadsAssigned * 0.35 &&
      rep.leadsAssigned >= 20
    ) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: "medium",
        title: "Convert more leads to appointments",
        reasoning: `Only ${Math.round((rep.appointmentsSet / rep.leadsAssigned) * 100)}% of assigned leads (${rep.appointmentsSet}/${rep.leadsAssigned}) reached the appointment stage. Hot shoppers are stalling between first contact and a scheduled visit.`,
        action:
          "Use the AI BDC Assistant to send payment-focused texts within 10 minutes of assignment. Offer two specific test-drive times in every first response.",
      });
    }

    if (
      rep.rank === 1 &&
      rep.closingRate >= TEAM_AVG_CLOSE &&
      rep.avgResponseTimeMinutes <= 10
    ) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: "low",
        title: "Mentor the team on your workflow",
        reasoning: `${rep.name} leads the team in overall performance with ${rep.vehiclesSold} units sold and a ${rep.closingRate}% close rate. Consistency here is a competitive advantage for the store.`,
        action:
          "Share your first-contact script and follow-up cadence in the next sales meeting. Pair with Tyler or Sarah for ride-along lead reviews.",
      });
    }

    if (
      rep.avgResponseTimeMinutes <= 5 &&
      rep.closingRate >= TEAM_AVG_CLOSE &&
      rep.rank !== 1
    ) {
      coaching.push({
        salespersonId: rep.id,
        salespersonName: rep.name,
        priority: "low",
        title: "Maintain speed-to-lead excellence",
        reasoning: `${rep.name} responds in ${rep.avgResponseTimeMinutes} minutes on average with a ${rep.closingRate}% close rate — top-tier on both metrics. Protect this workflow as lead volume increases.`,
        action:
          "Document your response templates for the team playbook. Consider taking overflow leads during peak weekend traffic.",
      });
    }
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return coaching.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );
}
