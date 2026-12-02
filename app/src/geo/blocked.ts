/**
 * Jurisdictions where the HLO web interface is not offered.
 * ISO 3166-1 alpha-2 country codes and `${country}-${ISO 3166-2 subdivision}` regions,
 * evaluated from Cloudflare's `request.cf.country` and `request.cf.regionCode`.
 */
export const BLOCKED_COUNTRIES: readonly string[] = [
  "US", "PR", "GU", "VI", "AS", "MP", "UM", // the US and its territories
  "CU", "IR", "MM", "KP", "SY",
];
export const BLOCKED_REGIONS: readonly string[] = ["CA-ON", "UA-43", "UA-40", "UA-14", "UA-09"]; // Ontario; Crimea, Sevastopol, Donetsk, Luhansk

/** Countries with a blocked region: with the country known but the region missing, we cannot tell, so they are blocked. */
const REGIONAL_COUNTRIES: readonly string[] = [...new Set(BLOCKED_REGIONS.map((r) => r.split("-")[0]))];

/**
 * No country at all (local dev, unknown IP) is let through (fail-open).
 * A country that has blocked regions (CA, UA) arriving without a region is blocked (fail-closed).
 */
export function isBlocked(country?: string | null, region?: string | null): boolean {
  const c = (country ?? "").toUpperCase();
  if (!c) return false;
  if (BLOCKED_COUNTRIES.includes(c)) return true;
  const r = (region ?? "").toUpperCase();
  if (r === "") return REGIONAL_COUNTRIES.includes(c);
  return BLOCKED_REGIONS.includes(`${c}-${r}`);
}
