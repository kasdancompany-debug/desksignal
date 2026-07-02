import type { ExtensionSettings, ExtensionVinPayload } from "./types";
import { GLASS_PANEL_CSS } from "./glass-styles";
import { buildFollowUpCopies, fetchVinIntelligence, formatRelative, panelTierClass } from "./intelligence";

const PANEL_HOST_ID = "signaldesk-extension-host";

async function getSettings(): Promise<ExtensionSettings | null> {
  const result = await chrome.storage.local.get([
    "signaldesk_api_key",
    "signaldesk_api_base_url",
  ]);
  const apiKey = result.signaldesk_api_key as string | undefined;
  if (!apiKey) return null;
  return {
    apiKey,
    apiBaseUrl: (result.signaldesk_api_base_url as string) ?? "http://localhost:3000",
  };
}

export function mountGlassPanel(vin: string): void {
  const existing = document.getElementById(PANEL_HOST_ID);
  if (existing) {
    existing.remove();
  }

  const host = document.createElement("div");
  host.id = PANEL_HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = GLASS_PANEL_CSS;
  shadow.appendChild(style);

  const panel = document.createElement("div");
  panel.className = "sd-panel";
  panel.innerHTML = `
    <div class="sd-header">
      <div class="sd-brand">
        <div class="sd-logo">SD</div>
        <div>
          <h2>SignalDesk</h2>
          <p>Vehicle intelligence</p>
        </div>
      </div>
      <div class="sd-header-actions">
        <button class="sd-icon-btn" data-action="minimize" title="Minimize">−</button>
        <button class="sd-icon-btn" data-action="close" title="Close">×</button>
      </div>
    </div>
    <div class="sd-body">
      <div class="sd-loading">Loading intelligence…</div>
    </div>
  `;

  shadow.appendChild(panel);
  document.documentElement.appendChild(host);

  panel.querySelector('[data-action="close"]')?.addEventListener("click", () => {
    host.remove();
  });

  panel.querySelector('[data-action="minimize"]')?.addEventListener("click", () => {
    panel.classList.toggle("minimized");
  });

  loadPanelData(panel, vin, window.location.href);
}

async function loadPanelData(
  panel: HTMLElement,
  vin: string,
  pageUrl: string
): Promise<void> {
  const body = panel.querySelector(".sd-body");
  if (!body) return;

  const settings = await getSettings();
  if (!settings) {
    body.innerHTML = `
      <div class="sd-empty">
        Open the SignalDesk extension popup to connect your API key.
      </div>
    `;
    return;
  }

  try {
    const data = await fetchVinIntelligence(vin, settings);
    renderPanel(body, data, pageUrl);
  } catch (err) {
    body.innerHTML = `<div class="sd-error">${err instanceof Error ? err.message : "Failed to load"}</div>`;
  }
}

function renderPanel(
  body: Element,
  data: ExtensionVinPayload,
  pageUrl: string
): void {
  const copies = buildFollowUpCopies(data, pageUrl);
  const vehicleTitle = data.vehicle
    ? `${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}`
    : data.vin;

  body.innerHTML = `
    <div class="sd-vin">VIN ${data.vin}</div>
    <h3 class="sd-vehicle">${vehicleTitle}</h3>
    ${data.vehicle ? `<div class="sd-trim">${data.vehicle.trim} · Stock ${data.vehicle.stockNumber}</div>` : ""}

    <div class="sd-stats">
      <div class="sd-stat">
        <div class="sd-stat-value">${data.totalViews}</div>
        <div class="sd-stat-label">Views</div>
      </div>
      <div class="sd-stat">
        <div class="sd-stat-value">${data.hotShoppers}</div>
        <div class="sd-stat-label">Hot shoppers</div>
      </div>
      <div class="sd-stat">
        <div class="sd-stat-value">${data.topLeadScore}</div>
        <div class="sd-stat-label">Lead score</div>
      </div>
    </div>

    <div class="sd-glass-card">
      <div class="sd-card-label">Lead score</div>
      <div class="sd-score-row">
        <span class="${panelTierClass(data.topLeadTier)}">${data.topLeadTierLabel}</span>
        <strong>${data.topLeadScore}/100</strong>
      </div>
    </div>

    <div class="sd-glass-card">
      <div class="sd-card-label">Marketing source</div>
      <div class="sd-source">${data.marketingSource}</div>
    </div>

    ${
      data.recentSessions.length > 0
        ? `
    <div class="sd-glass-card">
      <div class="sd-card-label">Recent activity</div>
      <ul class="sd-activity-list">
        ${data.recentSessions
          .map(
            (s) => `
          <li class="sd-activity-item">
            <div>
              <div style="font-weight:600;font-family:monospace;font-size:10px">${s.visitorId}</div>
              <div class="sd-muted">${s.source} · ${s.pageViews} pages · ${formatRelative(s.lastActiveAt)}</div>
            </div>
            <span class="${panelTierClass(s.tier)}">${s.score}</span>
          </li>`
          )
          .join("")}
      </ul>
    </div>`
        : ""
    }

    <div class="sd-copy-row">
      <button class="sd-copy-btn" data-copy="sms">Copy SMS</button>
      <button class="sd-copy-btn" data-copy="email">Copy Email</button>
      <button class="sd-copy-btn" data-copy="facebook">Copy Facebook</button>
    </div>

    <button class="sd-primary-btn" data-action="open-dashboard">
      Open Full Vehicle Intelligence
    </button>
  `;

  body.querySelectorAll(".sd-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const channel = (btn as HTMLElement).dataset.copy as "sms" | "email" | "facebook";
      await navigator.clipboard.writeText(copies[channel]);
      btn.classList.add("copied");
      btn.textContent = "Copied!";
      setTimeout(() => {
        btn.classList.remove("copied");
        btn.textContent =
          channel === "sms"
            ? "Copy SMS"
            : channel === "email"
              ? "Copy Email"
              : "Copy Facebook";
      }, 2000);
    });
  });

  body.querySelector('[data-action="open-dashboard"]')?.addEventListener("click", () => {
    window.open(data.dashboardUrl, "_blank", "noopener");
  });
}

export function isInventoryPage(vin: string | null): boolean {
  if (!vin) return false;
  const url = window.location.href.toLowerCase();
  const hints = [
    "inventory",
    "vehicle",
    "vdp",
    "detail",
    "vin",
    "used-",
    "new-",
    "cars",
    "truck",
  ];
  return hints.some((h) => url.includes(h)) || !!document.querySelector("[data-vin], .vin, #vin");
}
