import { PIXEL_ID } from "@/lib/placeholder-data";

/** Public base URL where pixel.js is hosted (no trailing slash). */
export function getPixelCdnUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_PIXEL_CDN_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://app.signaldesk.com";

  return url.replace(/\/$/, "");
}

export function getDefaultSiteId(): string {
  return process.env.NEXT_PUBLIC_PIXEL_SITE_ID ?? PIXEL_ID;
}

export function buildPixelInstallSnippet(siteId: string): string {
  return `<script async src="${getPixelCdnUrl()}/pixel.js?site=${siteId}"></script>`;
}
