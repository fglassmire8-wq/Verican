import { CANONICAL_SITE_ORIGIN } from "./seo";

export const WWW_SITE_HOST = "www.greenvaultnj.com";

export type HostHeaders = {
  get(name: string): string | null;
};

function firstHeader(headers: HostHeaders, name: string): string | undefined {
  const raw = headers.get(name);
  if (!raw) return undefined;
  const value = raw.split(",")[0]?.trim();
  return value || undefined;
}

/** Hostname from x-forwarded-host or Host, without a port. */
export function requestHostname(headers: HostHeaders): string | null {
  const host = firstHeader(headers, "x-forwarded-host") || firstHeader(headers, "host");
  if (!host) return null;
  try {
    return new URL(`http://${host}`).hostname.toLowerCase();
  } catch {
    return host.replace(/:\d+$/, "").toLowerCase();
  }
}

export function isWwwSiteHost(hostname: string | null | undefined): boolean {
  return hostname?.toLowerCase() === WWW_SITE_HOST;
}

/**
 * Permanent apex URL for a www request, preserving pathname and query.
 * Returns null when the request is already on another host.
 */
export function wwwToApexRedirectUrl(input: {
  headers: HostHeaders;
  pathname: string;
  search: string;
}): URL | null {
  if (!isWwwSiteHost(requestHostname(input.headers))) return null;
  const path = input.pathname.startsWith("/") ? input.pathname : `/${input.pathname}`;
  const search = input.search && input.search !== "?" ? input.search : "";
  return new URL(`${path}${search}`, CANONICAL_SITE_ORIGIN);
}
