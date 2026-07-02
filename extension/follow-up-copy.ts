export interface FollowUpCopyInput {
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  price?: number;
  vin?: string;
  url?: string;
  stockNumber?: string;
  recommendedAction?: string;
  dealershipName?: string;
}

export interface FollowUpCopies {
  sms: string;
  email: string;
  facebook: string;
  provider: string;
}

export interface FollowUpCopyProvider {
  readonly name: string;
  generate(input: FollowUpCopyInput): FollowUpCopies;
}

function vehicleLabel(input: FollowUpCopyInput): string {
  const parts = [input.year, input.make, input.model, input.trim].filter(Boolean);
  if (parts.length > 0) return parts.join(" ");
  if (input.vin) return `vehicle (VIN …${input.vin.slice(-6)})`;
  return "this vehicle";
}

function pricePhrase(price?: number): string {
  if (!price || price <= 0) return "";
  return ` priced at $${price.toLocaleString()}`;
}

function ctaFromAction(action?: string): { soft: string; payment: boolean } {
  if (!action) {
    return { soft: "book a quick test drive", payment: false };
  }
  const lower = action.toLowerCase();
  if (lower.includes("payment") || lower.includes("finance") || lower.includes("quote")) {
    return { soft: "send payment options or book a quick test drive", payment: true };
  }
  if (lower.includes("call") || lower.includes("contact")) {
    return { soft: "answer any questions or set up a visit", payment: false };
  }
  if (lower.includes("test drive")) {
    return { soft: "schedule a test drive", payment: false };
  }
  return { soft: "share more details or set up a time to visit", payment: false };
}

export class MockFollowUpCopyProvider implements FollowUpCopyProvider {
  readonly name = "mock";

  generate(input: FollowUpCopyInput): FollowUpCopies {
    const vehicle = vehicleLabel(input);
    const dealer = input.dealershipName ?? "our store";
    const price = pricePhrase(input.price);
    const cta = ctaFromAction(input.recommendedAction);
    const stock = input.stockNumber ? ` (Stock #${input.stockNumber})` : "";
    const link = input.url ? `\n\nView it here: ${input.url}` : "";

    const sms = [
      `Hey! Saw you were checking out the ${vehicle}.`,
      `It's still available${price} — want me to ${cta.soft}?`,
      `- ${dealer}`,
    ].join(" ");

    const emailSubject = `Your ${vehicle}${stock}`;
    const emailBody = [
      `Hi there,`,
      ``,
      `Thanks for your interest in the ${vehicle}${stock}. It's still available${price.replace(" priced at", " at")}.`,
      ``,
      `I'd be happy to ${cta.soft}. Just reply to this email or give us a call — whatever's easiest for you.`,
      link,
      ``,
      `Best,`,
      `${dealer}`,
    ].join("\n");

    const email = `Subject: ${emailSubject}\n\n${emailBody}`;

    const facebook = [
      `Hi! Thanks for your message about the ${vehicle}.`,
      `It's still available${price}. Happy to ${cta.soft} — just let me know what works for you.`,
      input.url ? `Here's the listing: ${input.url}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return {
      sms: sms.trim(),
      email: email.trim(),
      facebook: facebook.trim(),
      provider: this.name,
    };
  }
}

let provider: FollowUpCopyProvider = new MockFollowUpCopyProvider();

export function setFollowUpCopyProvider(next: FollowUpCopyProvider) {
  provider = next;
}

export function generateFollowUpCopies(input: FollowUpCopyInput): FollowUpCopies {
  return provider.generate(input);
}

export function formatAllCopies(copies: FollowUpCopies): string {
  return [
    "── SMS ──",
    copies.sms,
    "",
    "── EMAIL ──",
    copies.email,
    "",
    "── FACEBOOK MARKETPLACE ──",
    copies.facebook,
  ].join("\n");
}
