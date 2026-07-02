const VIN_REGEX = /\b[A-HJ-NPR-Z0-9]{17}\b/gi;

export function extractVins(text: string): string[] {
  const matches = text.match(VIN_REGEX);
  if (!matches) return [];

  const seen = new Set<string>();
  for (const raw of matches) {
    seen.add(raw.toUpperCase());
  }
  return [...seen];
}

export function extractVinFromUrl(url: string): string | null {
  try {
    const vins = extractVins(url);
    return vins[0] ?? null;
  } catch {
    return null;
  }
}

export function scanPageForVins(): { vin: string | null; vins: string[] } {
  const found: string[] = [];

  found.push(...extractVins(window.location.href));
  found.push(...extractVins(document.title || ""));

  const selectors = [
    "[data-vin]",
    ".vin",
    "#vin",
    '[itemprop="vehicleIdentificationNumber"]',
  ];

  for (const selector of selectors) {
    document.querySelectorAll(selector).forEach((el) => {
      const attr = el.getAttribute("data-vin");
      const text = el.textContent ?? "";
      if (attr) found.push(...extractVins(attr));
      found.push(...extractVins(text));
    });
  }

  if (document.body?.innerText) {
    const bodyText = document.body.innerText.slice(0, 50000);
    found.push(...extractVins(bodyText));
  }

  const unique = [...new Set(found.map((v) => v.toUpperCase()))];
  return { vin: unique[0] ?? null, vins: unique };
}
