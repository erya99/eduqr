import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { getDbUser } from "@/lib/auth";
import { LEGAL_UPDATED, LEGAL_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Güncellenen Koşullar | EduQR" };

const prisma = new PrismaClient();

async function accept(formData: FormData) {
  "use server";
  const user = await getDbUser();
  if (!user) redirect("/sign-in");
  if (formData.get("terms") !== "on") throw new Error("Kullanım Koşulları onaylanmalıdır.");
  await prisma.user.update({
    where: { id: user.id },
    data: { termsAcceptedAt: new Date(), legalVersion: LEGAL_VERSION },
  });
  redirect("/admin");
}

// Sözleşmeyi henüz onaylamamış (eski) üyeler panele girmeden önce bu sayfaya yönlendirilir.
export default async function AcceptTermsPage() {
  const user = await getDbUser();
  if (!user) redirect("/sign-in");
  if (user.termsAcceptedAt) redirect("/admin");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form action={accept} className="w-full max-w-[460px] bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4 text-sm text-gray-700">
        <h1 className="text-lg font-semibold text-gray-900">Yasal metinlerimiz güncellendi</h1>
        <p className="leading-relaxed">
          {LEGAL_UPDATED} tarihinde kullanım koşullarımızı ve kişisel verilerin korunmasına ilişkin metinlerimizi
          güncelledik. Ayrıca giriş altyapımızı Türkiye&apos;deki kendi sunucularımıza taşıdık. Panele devam etmek için
          güncel Kullanım Koşulları&apos;nı onaylamanız gerekiyor.
        </p>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 leading-relaxed">
          Kişisel verilerinizin nasıl işlendiğini{" "}
          <Link href="/legal/kvkk" target="_blank" className="text-blue-600 underline">KVKK Aydınlatma Metni</Link>
          &apos;nden öğrenebilirsiniz.
        </div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-blue-600 shrink-0" />
          <span className="leading-relaxed">
            <Link href="/legal/terms" target="_blank" className="text-blue-600 underline">Kullanım Koşulları ve Üyelik Sözleşmesi</Link>
            &apos;ni okudum ve kabul ediyorum. <span className="text-red-600">*</span>
          </span>
        </label>
        <Button type="submit" className="w-full">Onayla ve devam et</Button>
      </form>
    </div>
  );
}
