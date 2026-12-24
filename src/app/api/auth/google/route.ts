import { NextRequest, NextResponse } from "next/server";
import { OAUTH_COOKIE, cookieOptions, randomToken, safeNext, sha256b64url, sign } from "@/lib/session";

export const dynamic = "force-dynamic";

// "Google ile devam et" butonu buraya gelir; kullanıcıyı Google'ın giriş sayfasına yönlendirir.
export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const canonical = new URL(appUrl);

  // www.eduqr.tr gibi farklı bir adresten gelindiyse önce ana adrese taşı (çerezler aynı alan adında olmalı)
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host && host !== canonical.host && !host.startsWith("localhost")) {
    return NextResponse.redirect(new URL(req.nextUrl.pathname + req.nextUrl.search, appUrl));
  }

  const state = randomToken();
  const verifier = randomToken(48);
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const terms = req.nextUrl.searchParams.get("terms") === "1";

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${appUrl}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: await sha256b64url(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });

  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  res.cookies.set(
    OAUTH_COOKIE,
    await sign({ state, verifier, next, terms, exp: Math.floor(Date.now() / 1000) + 600 }),
    cookieOptions(600),
  );
  return res;
}
