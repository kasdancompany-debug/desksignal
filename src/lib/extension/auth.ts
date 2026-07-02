import { isProduction } from "@/lib/config";

const DEFAULT_DEMO_KEY = "sd_ext_demo_key";

function configuredKeys(): string[] {
  if (process.env.SIGNALDESK_EXTENSION_API_KEYS) {
    return process.env.SIGNALDESK_EXTENSION_API_KEYS.split(",").map((k) => k.trim());
  }
  if (process.env.SIGNALDESK_EXTENSION_API_KEY) {
    return [process.env.SIGNALDESK_EXTENSION_API_KEY.trim()];
  }
  if (!isProduction) {
    return [DEFAULT_DEMO_KEY];
  }
  return [];
}

export function validateExtensionApiKey(key: string | null | undefined): boolean {
  if (!key?.trim()) return false;
  const configured = configuredKeys();
  if (configured.length === 0) return false;
  return configured.includes(key.trim());
}

export function extractApiKey(request: Request): string | null {
  const header =
    request.headers.get("x-api-key") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  return header?.trim() || null;
}

export function extensionUnauthorized() {
  return Response.json({ error: "Invalid or missing API key" }, { status: 401 });
}
