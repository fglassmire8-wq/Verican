import { isSearchCrawler } from "./search-crawler";
import { AGE_COOKIE } from "./visitor";

/** One year, matching `/api/age`. */
export const AGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
export const AGE_COOKIE_VALUE = "1";

/**
 * Paths that stay reachable without the gv_21 cookie.
 * The client popup also skips these so legal pages and /age stay usable.
 */
export function isAgeGateExemptPath(pathname: string): boolean {
  if (pathname.startsWith("/api")) return true;
  if (pathname.startsWith("/_next/static")) return true;
  if (pathname.startsWith("/_next/image")) return true;
  if (pathname.startsWith("/uploads")) return true;
  if (pathname.startsWith("/media")) return true;
  if (pathname === "/favicon.ico") return true;
  if (pathname === "/age" || pathname.startsWith("/age/")) return true;
  if (pathname === "/privacy" || pathname.startsWith("/privacy/")) return true;
  if (pathname === "/terms" || pathname.startsWith("/terms/")) return true;
  if (pathname === "/robots.txt") return true;
  if (pathname === "/sitemap.xml") return true;
  if (pathname === "/opengraph-image" || pathname.startsWith("/opengraph-image")) return true;
  if (pathname === "/twitter-image" || pathname.startsWith("/twitter-image")) return true;
  if (pathname === "/vault-interior.jpg") return true;
  return false;
}

const EXTRA_BOT_MARKERS = [
  "uptimerobot",
  "pingdom",
  "statuscake",
  "betteruptime",
  "better stack",
  "site24x7",
  "facebookexternalhit",
  "facebot",
  "twitterbot",
  "linkedinbot",
  "slackbot",
  "discordbot",
  "telegrambot",
  "whatsapp",
  "pinterest",
  "redditbot",
  "embedly",
  "quora link preview",
  "skypeuripreview",
  "vkshare",
  "w3c_validator",
] as const;

export function readCookieValue(cookieHeader: string, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    if (trimmed.slice(0, eq) === name) return trimmed.slice(eq + 1);
  }
  return undefined;
}

export function hasAgeConfirmationCookie(cookieHeader: string | null | undefined): boolean {
  return readCookieValue(cookieHeader ?? "", AGE_COOKIE) === AGE_COOKIE_VALUE;
}

export function isAgeGateBot(input: {
  userAgent?: string | null;
  webdriver?: boolean;
}): boolean {
  if (input.webdriver) return true;
  if (isSearchCrawler(input.userAgent)) return true;
  const ua = input.userAgent?.toLowerCase() ?? "";
  if (!ua.trim()) return false;
  return EXTRA_BOT_MARKERS.some((marker) => ua.includes(marker));
}

export function shouldShowClientAgeGate(input: {
  pathname: string;
  cookieHeader?: string | null;
  userAgent?: string | null;
  webdriver?: boolean;
}): boolean {
  if (isAgeGateExemptPath(input.pathname)) return false;
  if (hasAgeConfirmationCookie(input.cookieHeader)) return false;
  if (isAgeGateBot({ userAgent: input.userAgent, webdriver: input.webdriver })) return false;
  return true;
}

/** First-party cookie string matching `/api/age` attributes. */
export function ageConfirmationCookieString(options?: { secure?: boolean }): string {
  const parts = [
    `${AGE_COOKIE}=${AGE_COOKIE_VALUE}`,
    "Path=/",
    `Max-Age=${AGE_COOKIE_MAX_AGE}`,
    "SameSite=Lax",
  ];
  if (options?.secure) parts.push("Secure");
  return parts.join("; ");
}
