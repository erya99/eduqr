import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LEGAL_VERSION, TRIAL_DAYS } from "@/lib/legal";

const prisma = new PrismaClient();

async function createRestaurant(formData: FormData) {
  "use server";
  const user = await currentUser();
  if (!user) return;

  // Sözleşme onayı olmadan hesap açılmaz (sosyal girişle kayıt olanlar dahil)
  if (formData.get("terms") !== "on") {
    throw new Error("Kullanım Koşulları onaylanmalıdır.");
  }

  // Onay kaydı (delil): onay anı ve metin versiyonu veritabanına yazılır
  if (!user.termsAcceptedAt) {
    await prisma.user.update({
      where: { id: user.id },
      data: { termsAcceptedAt: new Date(), legalVersion: LEGAL_VERSION },
    });
  }

  const name = formData.get("name") as string;
  // Slug oluştur (Türkçe karakterleri temizle, boşlukları tire yap)
  const slug = name.toLowerCase()
    .replace(/ /g, "-")
    .replace(/[ıİğĞüÜşŞöÖçÇ]/g, (match) => {
        const map: any = { 'ı': 'i', 'İ': 'i', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ş': 's', 'Ş': 's', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
        return map[match];
    });

  await prisma.restaurant.create({
    data: {
      name,
      slug,
      userId: user.id,
      // Sitede ilan edilen "İlk 30 gün ücretsiz" deneme süresi
      isSubscribed: true,
      subscriptionEnds: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
    }
  });

  redirect("/admin");
}

export default async function OnboardingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-[400px]">
        <CardHeader>
          <CardTitle>Restoranını Oluştur</CardTitle>
          <CardDescription>Başlamak için işletmenize bir isim verin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createRestaurant} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">İşletme Adı</Label>
              <Input id="name" name="name" placeholder="Örn: Paşa Döner" required />
            </div>

            <label className="flex items-start gap-3 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-blue-600 shrink-0" />
              <span>
                <Link href="/legal/terms" target="_blank" className="text-blue-600 underline">
                  Kullanım Koşulları ve Üyelik Sözleşmesi
                </Link>
                &apos;ni okudum ve kabul ediyorum. <span className="text-red-600">*</span>
              </span>
            </label>
            <p className="text-xs text-gray-500 leading-relaxed">
              Kişisel verilerinizin işlenmesi hakkında bilgi için{" "}
              <Link href="/legal/kvkk" target="_blank" className="text-blue-600 underline">KVKK Aydınlatma Metni</Link>
              &apos;ni inceleyebilirsiniz.
            </p>

            <Button type="submit" className="w-full">Kurulumu Tamamla</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
