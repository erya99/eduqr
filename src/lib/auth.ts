import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";
import { SESSION_COOKIE, verify, type SessionPayload } from "@/lib/session";

const prisma = new PrismaClient();

// Oturumdaki kullanıcıyı veritabanından getirir (istek başına bir kez).
export const getDbUser = cache(async () => {
  const store = await cookies();
  const session = await verify<SessionPayload>(store.get(SESSION_COOKIE)?.value);
  if (!session?.uid) return null;
  return prisma.user.findUnique({ where: { id: session.uid } });
});

// Eski Clerk `currentUser()` ile aynı şekli döndürür; mevcut kod değişmeden çalışır.
export async function currentUser() {
  const u = await getDbUser();
  if (!u) return null;
  const [firstName, ...rest] = (u.name || "").split(" ");
  return {
    id: u.id,
    emailAddresses: [{ emailAddress: u.email }],
    firstName: firstName || null,
    lastName: rest.join(" ") || null,
    fullName: u.name,
    termsAcceptedAt: u.termsAcceptedAt,
  };
}

// Eski Clerk `auth()` ile uyumlu
export async function auth() {
  const u = await getDbUser();
  return { userId: u?.id ?? null };
}
