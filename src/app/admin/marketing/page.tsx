import { PrismaClient } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Image as ImageIcon, Download, ExternalLink, Gift, Eye, EyeOff, Printer } from "lucide-react"; // İkonlar güncellendi
import CouponManager from "@/components/admin/CouponManager";
import ConfirmDeleteButton from "@/components/admin/ConfirmDeleteButton";
import QRCodeCard from "@/components/admin/QRCodeCard";
import { createWheelItem, deleteWheelItem, toggleWheelItemStatus } from "@/actions/wheel-actions";

const prisma = new PrismaClient();

export default async function MarketingPage({ searchParams }: { searchParams: Promise<{ kupon?: string }> }) {
  const user = await currentUser();
  if (!user) return redirect("/sign-in");

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id },
    include: {
      wheelItems: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!restaurant) return <div>Önce restoran oluşturun.</div>;

  const items = restaurant.wheelItems;
  const totalWeight = items.reduce((sum, item) => sum + (item.isActive ? item.percentage : 0), 0);

  const { kupon } = await searchParams;
  const couponQuery = typeof kupon === "string" ? kupon.trim().toUpperCase() : "";
  const coupons = await prisma.coupon.findMany({
    where: { restaurantId: restaurant.id, ...(couponQuery && { code: couponQuery }) },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  return (
    <div className="space-y-8 p-4 animate-in fade-in duration-500">
      
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Kampanyalar</h2>
        <p className="text-muted-foreground">
          Masalara koyacağınız QR kod, menü resmi ve hediye çarkı burada.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* 1. KART: QR KOD */}
        <QRCodeCard slug={restaurant.slug} />

        {/* 2. KART: MENÜ GÖRSELİ İNDİRME */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                Menü resmi
            </CardTitle>
            <CardDescription>
              Menünüzü tek bir resim olarak indirin; WhatsApp'tan gönderin ya da yazdırın.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex flex-col gap-3">
                 <Button asChild className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700" variant="default">
                    {/* Link aynı kalıyor (?pdf=true), ama artık arka planda PNG indirici çalışacak */}
                    <Link href={`/${restaurant.slug}?pdf=true`} target="_blank">
                        <Download className="mr-2 h-5 w-5" />
                        Menü resmini indir
                    </Link>
                 </Button>

                 <Button asChild variant="outline" className="w-full">
                    <Link href={`/${restaurant.slug}`} target="_blank">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Menümü müşteri gibi gör
                    </Link>
                 </Button>
             </div>
          </CardContent>
        </Card>
      </div>

      <hr className="border-gray-200 dark:border-gray-800" />

      {/* --- ALT KISIM: ÇARKIFELEK YÖNETİMİ --- */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800 dark:text-white mb-6">
            <Gift className="text-purple-600 w-8 h-8" /> Hediye çarkı
        </h1>
        
        <div className="grid lg:grid-cols-2 gap-8">
            <Card className="h-fit">
            <CardHeader>
                <CardTitle>Çarka hediye ekle</CardTitle>
                <CardDescription>Müşteri çarkı çevirince bunlardan birini kazanır.</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={createWheelItem.bind(null, restaurant.id)} className="space-y-4">
                <div className="space-y-2">
                    <Label>Hediye</Label>
                    <Input name="label" required placeholder="Örn: Bedava çay" />
                </div>
                <div className="space-y-2">
                    <Label>Ne kadar sık çıksın? (1 ile 100 arası)</Label>
                    <Input name="percentage" type="number" defaultValue="10" min="1" max="100" />
                    <p className="text-xs text-muted-foreground">Sayı büyüdükçe daha sık çıkar. Pahalı hediyeye küçük sayı yazın.</p>
                </div>
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                    <Gift className="w-4 h-4 mr-2" /> Ekle
                </Button>
                </form>
            </CardContent>
            </Card>

            <Card>
            <CardHeader>
                <CardTitle>Çarktaki hediyeler ({items.length})</CardTitle>
                <CardDescription>Gizlediğiniz hediye çarkta çıkmaz.</CardDescription>
            </CardHeader>
            <CardContent>
                {items.length === 0 ? (
                    <div className="text-center py-10 border-2 border-dashed rounded-xl bg-gray-50 dark:bg-gray-900/50">
                        <Gift className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">Henüz hediye eklemediniz.</p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {items.map((item) => (
                            <li 
                                key={item.id} 
                                className={`flex flex-wrap justify-between items-center gap-3 p-3 border rounded-lg transition-all ${
                                item.isActive 
                                    ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm" 
                                    : "bg-gray-50 dark:bg-gray-900 border-dashed border-gray-300 opacity-60"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-2.5 h-2.5 rounded-full ${item.isActive ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-gray-400"}`} />
                                    <div>
                                        <div className={`font-semibold ${item.isActive ? "text-gray-900 dark:text-white" : "text-gray-500 line-through"}`}>
                                            {item.label}
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            {item.isActive && totalWeight > 0
                                              ? `Çıkma şansı: %${Math.round((item.percentage / totalWeight) * 100)}`
                                              : "Gizli, çarkta çıkmaz"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <form action={toggleWheelItemStatus.bind(null, item.id, item.isActive)}>
                                        <Button variant="outline" className="h-10 px-3">
                                            {item.isActive ? <EyeOff className="mr-1.5 w-4 h-4" /> : <Eye className="mr-1.5 w-4 h-4" />}
                                            {item.isActive ? "Gizle" : "Göster"}
                                        </Button>
                                    </form>

                                    <ConfirmDeleteButton
                                        name={item.label}
                                        description="Bu hediye çarktan silinir. Kazanılmış kuponlar geçerli kalır."
                                        onDelete={deleteWheelItem.bind(null, item.id)}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
            </Card>
        </div>

        <CouponManager coupons={coupons} query={couponQuery} />
      </div>
    </div>
  );
}
