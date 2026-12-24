import type { Metadata } from "next";
import { redirect } from "next/navigation";
import GoogleAuthCard from "@/components/auth/GoogleAuthCard";
import { getDbUser } from "@/lib/auth";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Giriş Yap | EduQR" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getDbUser()) redirect(next);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
      <GoogleAuthCard mode="signin" next={next} error={sp.error} />
    </div>
  );
}
