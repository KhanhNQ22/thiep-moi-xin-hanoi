import { NextResponse, type NextRequest } from "next/server";

// Redirect "/" and any non-prefixed public page to the default locale.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const accept = req.headers.get("accept-language") ?? "";
  const locale = accept.toLowerCase().startsWith("en") ? "en" : "vi";
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!vi(?:/|$)|en(?:/|$)|c/|demo/|admin|_next|favicon|robots|sitemap|uploads|.*\\..*).*)"],
};
