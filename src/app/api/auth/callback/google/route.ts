import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { LEGAL_VERSION } from "@/lib/legal";
import { OAUTH_COOKIE, SESSION_COOKIE, SESSION_DAYS, cookieOptions, sign, verify } from "@/lib/session";

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

type OAuthState = { state: string; verifier: string; next: string; terms: boolean };

function fail(appUrl: string, code: string) {
  const res = NextResponse.redirect(`${appUrl}/sign-in?error=${code}`);
  res.cookies.delete(OAUTH_COOKIE);
  return res;
}

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const sp = req.nextUrl.searchParams;

  if (sp.get("error")) return fail(appUrl, "cancelled");

  const saved = await verify<OAuthState>(req.cookies.get(OAUTH_COOKIE)?.value);
  const code = sp.get("code");
  if (!saved || !code || sp.get("state") !== saved.state) return fail(appUrl, "state");

  // Yetki kodunu Google'dan token ile değiştir (PKCE)
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${appUrl}/api/auth/callback/google`,
      grant_type: "authorization_code",
      code_verifier: saved.verifier,
    }),
  });
  if (!tokenRes.ok) return fail(appUrl, "token");
  const tokens = await tokenRes.json();

  // id_token doğrudan Google'ın token adresinden TLS üzerinden alındığı için içeriğine güvenilebilir
  // (OpenID Connect Core 3.1.3.7); yine de alıcı, yayıncı ve süre kontrol edilir.
  let claims: any;
  try {
    claims = JSON.parse(Buffer.from(String(tokens.id_token).split(".")[1], "base64url").toString("utf8"));
  } catch {
    return fail(appUrl, "token");
  }
  const issOk = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  if (!issOk || claims.aud !== process.env.GOOGLE_CLIENT_ID || claims.exp < Date.now() / 1000) {
    return fail(appUrl, "token");
  }
  if (!claims.email || claims.email_verified !== true) return fail(appUrl, "email");

  const email = String(claims.email).toLowerCase();
  const name = typeof claims.name === "string" ? claims.name.slice(0, 120) : null;

  // Mevcut kullanıcıyı e-postasıyla bul (Clerk'ten gelen eski ID korunur); yoksa yeni hesap aç
  let user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name, role: "RESTAURANT_OWNER" } });
  }

  user = await prisma.user.update({
    where: { id: user.id },
    data: {
      lastLoginAt: new Date(),
      ...(name && !user.name ? { name } : {}),
      // Kayıt ekranında sözleşme onaylandıysa onay anını kaydet
      ...(saved.terms && !user.termsAcceptedAt ? { termsAcceptedAt: new Date(), legalVersion: LEGAL_VERSION } : {}),
    },
  });

  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const res = NextResponse.redirect(`${appUrl}${saved.next}`);
  res.cookies.set(SESSION_COOKIE, await sign({ uid: user.id, email: user.email, exp }), cookieOptions(SESSION_DAYS * 86400));
  res.cookies.delete(OAUTH_COOKIE);
  return res;
}
