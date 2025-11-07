// middleware.ts (project root)
import { NextResponse, type NextRequest } from "next/server";

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "ai_site_maker_session";

// Public routes that don't require auth
const PUBLIC_PATHS = new Set([
  "/login",
  "/signup",
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/logout",
  "/api/auth/me",
  "/favicon.ico",
]);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow Next.js internals and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Allow explicitly public paths
  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  // Check if the encrypted session cookie exists
  const hasSession = req.cookies.get(COOKIE_NAME);
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname); // optional: return after login
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Run on everything except Next internals; we further filter inside
export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
