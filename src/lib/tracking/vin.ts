// ISO 3779 VIN pattern — 17 chars, excludes I, O, Q
const VIN_REGEX = /\b[A-HJ-NPR-Z0-9]{17}\b/gi;

export function extractVins(text: string): string[] {
  const matches = text.match(VIN_REGEX);
  if (!matches) return [];

  const seen = new Set<string>();
  for (const raw of matches) {
    const vin = raw.toUpperCase();
    if (isValidVin(vin)) seen.add(vin);
  }
  return [...seen];
}

export function isValidVin(vin: string): boolean {
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return false;

  const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  const transliteration: Record<string, number> = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
    J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
    S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
    "0": 0, "1": 1, "2": 2, "3": 3, "4": 4,
    "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
  };

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += (transliteration[vin[i]] ?? 0) * weights[i];
  }

  const checkDigit = sum % 11;
  const expected = checkDigit === 10 ? "X" : String(checkDigit);
  return vin[8] === expected;
}

export function sanitizeVin(vin: string | undefined): string | undefined {
  if (!vin) return undefined;
  const normalized = vin.toUpperCase().trim();
  return isValidVin(normalized) ? normalized : undefined;
}
