/**
 * Canonical public origin and indexable paths for greenvaultnj.com.
 * Canonicals, the sitemap, and JSON-LD always use the non-www HTTPS host.
 */

export const CANONICAL_SITE_ORIGIN = "https://greenvaultnj.com";

/** Indexable public routes listed in sitemap.xml (product URLs are added from the database). */
export const SITEMAP_PUBLIC_PATHS = [
  "/",
  "/reviews",
  "/affiliate",
  "/privacy",
  "/terms",
] as const;

/** Auth walls and the age interstitial — public, but not for search indexes. */
export const SITEMAP_EXCLUDED_PATHS = ["/age", "/login", "/join"] as const;

/** Privacy and Terms copy last changed on this date. */
export const LEGAL_PAGES_LAST_MODIFIED = new Date("2026-09-25T00:00:00.000Z");

export function canonicalUrl(path: string): string {
  if (!path || path === "/") return `${CANONICAL_SITE_ORIGIN}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${CANONICAL_SITE_ORIGIN}${normalized}`;
}

export function canonicalAlternates(path: string): { canonical: string } {
  return { canonical: canonicalUrl(path) };
}

export function absolutePublicUrl(path: string | null | undefined): string | undefined {
  const value = path?.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return canonicalUrl(value.startsWith("/") ? value : `/${value}`);
}

export function isSitemapExcludedPath(path: string): boolean {
  return (SITEMAP_EXCLUDED_PATHS as readonly string[]).includes(path);
}

export function latestDate(dates: Array<Date | null | undefined>): Date | undefined {
  let latest: Date | undefined;
  for (const date of dates) {
    if (!date) continue;
    if (!latest || date.getTime() > latest.getTime()) latest = date;
  }
  return latest;
}
