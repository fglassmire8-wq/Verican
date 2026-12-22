import { NextResponse } from "next/server";
import { AGE_COOKIE_MAX_AGE, AGE_COOKIE_VALUE } from "@/lib/age-gate";
import { publicUrl } from "@/lib/public-origin";
import { AGE_COOKIE } from "@/lib/visitor";

function wantsJson(request: Request): boolean {
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("application/json");
}

function applyAgeCookie(response: NextResponse) {
  response.cookies.set(AGE_COOKIE, AGE_COOKIE_VALUE, {
    path: "/",
    maxAge: AGE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
}

export async function POST(request: Request) {
  const form = await request.formData();
  const next = String(form.get("next") || "/");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (wantsJson(request)) {
    const response = NextResponse.json({ ok: true, next: safeNext });
    applyAgeCookie(response);
    return response;
  }

  const response = NextResponse.redirect(publicUrl(safeNext, request));
  applyAgeCookie(response);
  return response;
}
