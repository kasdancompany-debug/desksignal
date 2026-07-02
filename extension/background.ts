import type { RuntimeMessage } from "./types";

chrome.runtime.onMessage.addListener((message: RuntimeMessage) => {
  if (message.type === "VIN_DETECTED" && message.payload.vin) {
    chrome.storage.session.set({
      signaldesk_page_vin: message.payload.vin,
      signaldesk_page_url: message.payload.url,
    });
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.active) {
    chrome.storage.session.remove(["signaldesk_page_vin", "signaldesk_page_vins"]);
  }
});

export {};
