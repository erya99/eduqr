import type { Metadata } from "next";
import { redirect } from "next/navigation";
import GoogleAuthCard from "@/components/auth/GoogleAuthCard";
import { getDbUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Kayıt Ol | EduQR" };

export default async function Page() {
  if (await getDbUser()) redirect("/admin");

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
      <GoogleAuthCard mode="signup" next="/admin" />
    </div>
  );
}
