import { scoreToTier } from "@/lib/scoring/engine";
import { dealershipSettings } from "@/lib/placeholder-data";
import type {
  BdcAssistantInput,
  BdcAssistantOutput,
  BdcMessageVariation,
  BdcTone,
} from "./types";

function pricePhrase(price?: number): string {
  if (!price || price <= 0) return "";
  return ` at $${price.toLocaleString()}`;
}

function stockPhrase(stockNumber?: string): string {
  return stockNumber ? ` (Stock #${stockNumber})` : "";
}

function scoreContext(score: number, tier: string): string {
  if (tier === "buy_now" || score >= 75) return "high-intent";
  if (tier === "hot" || score >= 50) return "engaged";
  if (tier === "warm" || score >= 25) return "warming";
  return "early-stage";
}

function interactionHint(interactions: string): string {
  const lower = interactions.toLowerCase();
  if (lower.includes("finance") || lower.includes("payment")) return "payment";
  if (lower.includes("trade")) return "trade";
  if (lower.includes("call")) return "call";
  if (lower.includes("form") || lower.includes("submit")) return "form";
  if (lower.includes("visit") || lower.includes("return")) return "return";
  return "browse";
}

function buildTextMessages(input: BdcAssistantInput): BdcMessageVariation[] {
  const { vehicleLabel, price, dealershipName, salespersonName } = input;
  const dealer = dealershipName ?? dealershipSettings.name;
  const rep = salespersonName ?? "your BDC team";
  const priceStr = pricePhrase(price);
  const hint = interactionHint(input.previousInteractions);

  const friendly = [
    `Hi! This is ${rep} at ${dealer}. I noticed you were looking at the ${vehicleLabel}${priceStr}.`,
    hint === "payment"
      ? "Happy to send payment options whenever works for you — just reply YES."
      : "Still available if you'd like more info or want to schedule a visit.",
    `— ${dealer}`,
  ].join(" ");

  const urgent = [
    `${dealer}: The ${vehicleLabel}${priceStr} is getting strong interest.`,
    hint === "payment"
      ? "I can hold it and send numbers today — reply CALL or TEXT."
      : "Want to lock in a test drive before the weekend? Reply YES and I'll set it up.",
  ].join(" ");

  const consultative = [
    `Hi from ${dealer}. Based on your recent browsing, the ${vehicleLabel} looks like a strong match.`,
    hint === "trade"
      ? "I can also walk through trade-in value and payment scenarios side by side."
      : "I can answer questions on trim, payments, or availability — what would help most?",
    "Reply with a good time to connect.",
  ].join(" ");

  return tones(friendly, urgent, consultative);
}

function buildEmails(input: BdcAssistantInput): BdcMessageVariation[] {
  const { vehicleLabel, price, stockNumber, dealershipName, salespersonName } = input;
  const dealer = dealershipName ?? dealershipSettings.name;
  const rep = salespersonName ?? "Business Development";
  const priceStr = pricePhrase(price);
  const stock = stockPhrase(stockNumber);
  const hint = interactionHint(input.previousInteractions);
  const context = scoreContext(input.leadScore, input.leadTier);

  function email(tone: BdcTone, subject: string, body: string[]): string {
    const greeting =
      tone === "friendly"
        ? "Hi there,"
        : tone === "urgent"
          ? "Hello,"
          : "Good afternoon,";

  const closing =
      tone === "consultative"
        ? `I'd welcome the chance to help you compare options.\n\nBest regards,\n${rep}\n${dealer}`
        : `Let me know what works best for you.\n\nBest,\n${rep}\n${dealer}`;

    return `Subject: ${subject}\n\n${greeting}\n\n${body.join("\n\n")}\n\n${closing}`;
  }

  const friendly = email(
    "friendly",
    `Your ${vehicleLabel}${stock}`,
    [
      `Thank you for your interest in the ${vehicleLabel}${stock}. It's still available${priceStr.replace(" at", " at")}.`,
      input.previousInteractions
        ? `I saw you ${input.previousInteractions.toLowerCase().replace(/\.$/, "")} — I'd love to help with next steps.`
        : "I'd be happy to share more details or arrange a convenient time to visit.",
      hint === "payment"
        ? "I can send personalized payment options with no obligation."
        : "Feel free to reply to this email or call our store directly.",
    ]
  );

  const urgent = email(
    "urgent",
    `Still available: ${vehicleLabel}${stock}`,
    [
      `I wanted to reach out quickly — the ${vehicleLabel}${stock} remains available${priceStr}, and we're seeing solid shopper activity on this unit.`,
      `As a ${context} lead from ${input.source}, I'd recommend connecting soon if this vehicle is on your short list.`,
      hint === "payment"
        ? "I can send payment figures today if you'd like to move forward."
        : "I have openings for a test drive this week — shall I reserve a time for you?",
    ]
  );

  const consultative = email(
    "consultative",
    `Next steps on the ${vehicleLabel}`,
    [
      `Based on your activity on our site — including ${input.previousInteractions || "recent vehicle research"} — the ${vehicleLabel}${stock} appears to align with what you've been exploring.`,
      `Lead score context: ${input.leadScore}/100 (${input.leadTier.replace("_", " ")}), sourced via ${input.source}.`,
      hint === "trade"
        ? "If you're also considering a trade, we can provide a market-based appraisal and structure options that fit your budget."
        : "I'm happy to compare trims, payments, or similar in-stock alternatives so you can decide with confidence.",
    ]
  );

  return tones(friendly, urgent, consultative);
}

function buildTradeInOffers(input: BdcAssistantInput): BdcMessageVariation[] {
  const { vehicleLabel, dealershipName, salespersonName } = input;
  const dealer = dealershipName ?? dealershipSettings.name;
  const rep = salespersonName ?? "our team";

  const friendly = [
    `Hi! ${rep} here from ${dealer}.`,
    `While you're looking at the ${vehicleLabel}, we'd love to provide a no-pressure trade-in appraisal.`,
    `Send your year/make/miles or stop by — we'll give you a fair number and show how it applies to your deal.`,
    `— ${dealer}`,
  ].join(" ");

  const urgent = [
    `${dealer}: Trade values are strong this month.`,
    `If the ${vehicleLabel} is your target, let's appraise your trade today and see what we can put toward your down payment.`,
    `Reply TRADE or call us — offers are time-sensitive based on market conditions.`,
  ].join(" ");

  const consultative = [
    `At ${dealer}, we use live market data for trade appraisals — not generic book estimates.`,
    `Given your interest in the ${vehicleLabel} and ${input.previousInteractions || "recent site activity"}, I recommend reviewing trade equity and payment together.`,
    `I can outline scenarios with and without a trade so you can compare total cost of ownership.`,
    `Reply when you'd like to start the appraisal process.`,
  ].join(" ");

  return tones(friendly, urgent, consultative);
}

function buildAppointments(input: BdcAssistantInput): BdcMessageVariation[] {
  const { vehicleLabel, dealershipName, salespersonName } = input;
  const dealer = dealershipName ?? dealershipSettings.name;
  const rep = salespersonName ?? "our showroom team";

  const friendly = [
    `You're confirmed for a visit at ${dealer}!`,
    `We'll have the ${vehicleLabel} ready for you.`,
    `When you arrive, ask for ${rep}. If you need to reschedule, just reply to this message.`,
    `We look forward to meeting you!`,
  ].join(" ");

  const urgent = [
    `Appointment confirmed — ${dealer}.`,
    `Your ${vehicleLabel} test drive is on the calendar. This unit has active interest, so we're glad to have your visit secured.`,
    `Please arrive 10 minutes early. Reply CHANGE if you need a new time.`,
  ].join(" ");

  const consultative = [
    `Appointment confirmation — ${dealer}`,
    `Visit details: ${vehicleLabel} walkaround and test drive.`,
    `To make the most of your appointment, I'll prepare trim details, payment ranges, and trade options based on your prior browsing (${input.previousInteractions || "inventory research"}).`,
    `See you soon — ${rep} will be your point of contact.`,
  ].join(" ");

  return tones(friendly, urgent, consultative);
}

function tones(
  friendly: string,
  urgent: string,
  consultative: string
): BdcMessageVariation[] {
  return [
    { tone: "friendly", content: friendly },
    { tone: "urgent", content: urgent },
    { tone: "consultative", content: consultative },
  ];
}

export function generateBdcCopy(input: BdcAssistantInput): BdcAssistantOutput {
  return {
    text: buildTextMessages(input),
    email: buildEmails(input),
    tradeIn: buildTradeInOffers(input),
    appointment: buildAppointments(input),
    generatedAt: new Date().toISOString(),
    provider: "mock",
  };
}

export function buildInputFromForm(fields: {
  vehicleId: string;
  leadScore: number;
  source: string;
  previousInteractions: string;
  salespersonName?: string;
  vehicles: Array<{
    id: string;
    year: number;
    make: string;
    model: string;
    trim: string;
    stockNumber: string;
    price?: number;
  }>;
}): BdcAssistantInput | null {
  const vehicle = fields.vehicles.find((v) => v.id === fields.vehicleId);
  if (!vehicle) return null;

  const vehicleLabel = [vehicle.year, vehicle.make, vehicle.model, vehicle.trim]
    .filter(Boolean)
    .join(" ");

  return {
    vehicleLabel,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    trim: vehicle.trim,
    price: vehicle.price,
    stockNumber: vehicle.stockNumber,
    leadScore: fields.leadScore,
    leadTier: scoreToTier(fields.leadScore) as BdcAssistantInput["leadTier"],
    source: fields.source,
    previousInteractions: fields.previousInteractions,
    dealershipName: dealershipSettings.name,
    salespersonName: fields.salespersonName,
  };
}
