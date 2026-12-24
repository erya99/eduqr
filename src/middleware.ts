import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verify } from "@/lib/session";

// Giriş gerektiren sayfalar
const PROTECTED = [/^\/admin(\/|$)/, /^\/super-admin(\/|$)/, /^\/onboarding(\/|$)/, /^\/accept-terms(\/|$)/];

export default async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!PROTECTED.some((r) => r.test(pathname))) return NextResponse.next();

  const session = await verify(req.cookies.get(SESSION_COOKIE)?.value);
  if (session) return NextResponse.next();

  // nginx arkasında req.nextUrl iç adresi (localhost:3000) verir; sitenin gerçek adresi kullanılır
  const url = new URL("/sign-in", process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin);
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/super-admin/:path*", "/onboarding/:path*", "/accept-terms/:path*"],
};
