const DEFAULT_DEMO_KEY = "sd_ext_demo_key";

export function validateExtensionApiKey(key: string | null | undefined): boolean {
  if (!key?.trim()) return false;

  const configured =
    process.env.SIGNALDESK_EXTENSION_API_KEYS?.split(",").map((k) => k.trim()) ??
    (process.env.SIGNALDESK_EXTENSION_API_KEY
      ? [process.env.SIGNALDESK_EXTENSION_API_KEY.trim()]
      : [DEFAULT_DEMO_KEY]);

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
