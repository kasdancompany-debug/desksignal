import type { PageContext, RuntimeMessage } from "./types";
import { scanPageForVins } from "./vin";
import { isInventoryPage, mountGlassPanel } from "./page-panel";

const STORAGE_KEY_DISMISSED = "signaldesk_panel_dismissed_vin";

function getPageContext(): PageContext {
  const { vin, vins } = scanPageForVins();
  return {
    url: window.location.href,
    vin,
    vins,
  };
}

function publishContext(context: PageContext) {
  chrome.runtime.sendMessage({
    type: "VIN_DETECTED",
    payload: { vin: context.vin, url: context.url },
  } satisfies RuntimeMessage);

  chrome.storage.session.set({
    signaldesk_page_vin: context.vin,
    signaldesk_page_vins: context.vins,
    signaldesk_page_url: context.url,
  });
}

async function maybeShowPanel(vin: string | null) {
  if (!vin || !isInventoryPage(vin)) return;

  const dismissed = await chrome.storage.session.get(STORAGE_KEY_DISMISSED);
  if (dismissed[STORAGE_KEY_DISMISSED] === vin) return;

  if (!document.getElementById("signaldesk-extension-host")) {
    mountGlassPanel(vin);
  }
}

const context = getPageContext();
publishContext(context);
maybeShowPanel(context.vin);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_PAGE_CONTEXT") {
    sendResponse({ type: "PAGE_CONTEXT", payload: getPageContext() });
    return true;
  }
  return false;
});

const observer = new MutationObserver(() => {
  const next = getPageContext();
  const prevVin = context.vin;
  if (next.vin !== prevVin || next.vins.length !== context.vins.length) {
    Object.assign(context, next);
    publishContext(next);
    if (next.vin !== prevVin) {
      chrome.storage.session.remove(STORAGE_KEY_DISMISSED);
    }
    maybeShowPanel(next.vin);
  }
});

if (document.body) {
  observer.observe(document.body, { childList: true, subtree: true });
}

// Track dismiss so panel stays closed for this VIN this session
document.addEventListener(
  "click",
  (e) => {
    const target = e.target as HTMLElement;
    if (target?.dataset?.action === "close") {
      const ctx = getPageContext();
      if (ctx.vin) {
        chrome.storage.session.set({ [STORAGE_KEY_DISMISSED]: ctx.vin });
      }
    }
  },
  true
);
