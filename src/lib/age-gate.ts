/**
 * Paths that stay reachable without the gv_21 cookie.
 * Middleware still runs here so www can 301 to the apex host first.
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
