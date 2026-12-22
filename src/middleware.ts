import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAgeGateExemptPath } from "@/lib/age-gate";
import { publicUrl } from "@/lib/public-origin";
import { isSearchCrawler } from "@/lib/search-crawler";
import { wwwToApexRedirectUrl } from "@/lib/www-redirect";

const AGE_COOKIE = "gv_21";

export function middleware(request: NextRequest) {
  const apex = wwwToApexRedirectUrl({
    headers: request.headers,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });
  if (apex) {
    return NextResponse.redirect(apex, 301);
  }

  if (isAgeGateExemptPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const verified = request.cookies.get(AGE_COOKIE)?.value === "1";
  // Crawlers never send the age cookie, so they would only ever see /age.
  // A normal browser user agent still has to confirm before the page is served.
  if (verified || isSearchCrawler(request.headers.get("user-agent"))) {
    return NextResponse.next();
  }

  const url = publicUrl("/age", request);
  const next = request.nextUrl.pathname + request.nextUrl.search;
  if (next && next !== "/age") {
    url.searchParams.set("next", next);
  }
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|media|vault-interior\\.jpg).*)",
  ],
};
