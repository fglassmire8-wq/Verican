import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { wwwToApexRedirectUrl } from "@/lib/www-redirect";

export function middleware(request: NextRequest) {
  const apex = wwwToApexRedirectUrl({
    headers: request.headers,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });
  if (apex) {
    return NextResponse.redirect(apex, 301);
  }

  // Age confirmation is a client-side popup. Public pages always return their
  // full HTML so crawlers, previews, and monitors never see a 307 to /age.
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|media|vault-interior\\.jpg).*)",
  ],
};
