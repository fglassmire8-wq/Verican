import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { publicUrl } from "@/lib/public-origin";
import { isSearchCrawler } from "@/lib/search-crawler";

const AGE_COOKIE = "gv_21";

export function middleware(request: NextRequest) {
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
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|media|age|privacy|terms|robots.txt|sitemap.xml|opengraph-image|twitter-image|vault-interior\.jpg).*)",
  ],
};
