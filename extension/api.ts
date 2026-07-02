import type { ExtensionSettings, ExtensionVinPayload } from "./types";

const STORAGE_KEYS = {
  apiKey: "signaldesk_api_key",
  apiBaseUrl: "signaldesk_api_base_url",
} as const;

const DEFAULT_BASE_URL = "http://localhost:3000";

export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.apiKey,
    STORAGE_KEYS.apiBaseUrl,
  ]);

  return {
    apiKey: (result[STORAGE_KEYS.apiKey] as string) ?? "",
    apiBaseUrl: (result[STORAGE_KEYS.apiBaseUrl] as string) ?? DEFAULT_BASE_URL,
  };
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set({
    [STORAGE_KEYS.apiKey]: settings.apiKey,
    [STORAGE_KEYS.apiBaseUrl]: settings.apiBaseUrl.replace(/\/$/, ""),
  });
}

export async function verifyApiKey(
  apiKey: string,
  apiBaseUrl: string
): Promise<boolean> {
  const response = await fetch(`${apiBaseUrl.replace(/\/$/, "")}/api/extension/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify({ baseUrl: apiBaseUrl }),
  });

  return response.ok;
}

export async function fetchVinIntelligence(
  vin: string,
  settings: ExtensionSettings
): Promise<ExtensionVinPayload> {
  const base = settings.apiBaseUrl.replace(/\/$/, "");
  const url = `${base}/api/extension/vin/${encodeURIComponent(vin)}?baseUrl=${encodeURIComponent(base)}`;

  const response = await fetch(url, {
    headers: { "X-API-Key": settings.apiKey },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      (body as { error?: string }).error ?? `Request failed (${response.status})`
    );
  }

  return response.json();
}

export async function getActiveTabUrl(): Promise<string> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.url ?? "";
}

export async function getPageContextFromTab(): Promise<{
  url: string;
  vin: string | null;
  vins: string[];
}> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab?.id) {
    return { url: tab?.url ?? "", vin: null, vins: [] };
  }

  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "GET_PAGE_CONTEXT",
    });
    if (response?.payload) return response.payload;
  } catch {
    // content script may not be injected on chrome:// pages etc.
  }

  const stored = await chrome.storage.session.get(["signaldesk_page_vin", "signaldesk_page_vins"]);
  return {
    url: tab.url ?? "",
    vin: (stored.signaldesk_page_vin as string) ?? null,
    vins: (stored.signaldesk_page_vins as string[]) ?? [],
  };
}
