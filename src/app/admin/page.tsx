import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PrismaClient } from "@prisma/client";
import QRCodeCard from "@/components/admin/QRCodeCard";
import { currentUser } from "@/lib/auth"; 
import { redirect } from "next/navigation";
import { AlertTriangle, Eye, TrendingUp } from "lucide-react"; // İkonlar eklendi
import Link from "next/link";
import DailyViewsChart from "@/components/admin/DailyViewsChart";
import { dayKey } from "@/lib/dates";
import { missingInfo } from "@/lib/allergens";

const CHART_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  const user = await currentUser();

  if (!user) return <div>Giriş yapmalısınız.</div>;

  let dbUser = await prisma.user.findUnique({
    where: { email: user.emailAddresses[0].emailAddress }
  });

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        email: user.emailAddresses[0].emailAddress,
        id: user.id, 
        role: "RESTAURANT_OWNER",
        password: "" 
      }
    });
  }

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: dbUser.id }
  });

  if (!restaurant) {
    redirect("/onboarding"); 
  }

  const productCount = await prisma.product.count({
    where: { category: { restaurantId: restaurant.id } } 
  });
  
  const categoryCount = await prisma.category.count({
    where: { restaurantId: restaurant.id } 
  });

  // Bugünle biten 30 gün; ziyaret olmayan günler 0 görünür
  const today = new Date(dayKey(new Date())).getTime();
  const days = Array.from({ length: CHART_DAYS }, (_, i) => new Date(today - (CHART_DAYS - 1 - i) * DAY));
  const [stats, disclosures] = await Promise.all([
    prisma.dailyStat.findMany({
      where: { restaurantId: restaurant.id, date: { gte: days[0] } },
    }),
    prisma.product.findMany({
      where: { category: { restaurantId: restaurant.id } },
      select: { ingredients: true, calories: true, allergensConfirmed: true },
    }),
  ]);
  const viewsByDay = new Map(stats.map((s) => [s.date.getTime(), s.views]));
  const dailyViews = days.map((date) => ({ date, views: viewsByDay.get(date.getTime()) ?? 0 }));
  const missingCount = disclosures.filter((p) => missingInfo(p).length > 0).length;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
        Hoş Geldin, {restaurant.name} 👋
      </h1>
      
      {missingCount > 0 && (
        <Link
          href="/admin/products?durum=eksik"
          className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200"
        >
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            <strong>{missingCount} üründe</strong> içerik, kalori veya alerjen bilgisi eksik.{" "}
            <span className="underline">Eksikleri göster</span>
          </span>
        </Link>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* --- 1. GÖRÜNTÜLENME KARTI (YENİ) --- */}
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
              Menünüze kaç kez bakıldı
            </CardTitle>
            <Eye className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {restaurant.viewCount}
            </div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1 text-green-500"/>
              İlk günden bugüne
            </p>
          </CardContent>
        </Card>

        {/* --- 2. ÜRÜN KARTI --- */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ürün</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productCount}</div>
            <p className="text-xs text-muted-foreground">Menünüzdeki ürünler</p>
          </CardContent>
        </Card>

        {/* --- 3. KATEGORİ KARTI --- */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kategoriler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoryCount}</div>
            <p className="text-xs text-muted-foreground">Menünüzdeki bölümler</p>
          </CardContent>
        </Card>

        {/* --- 4. QR KOD KARTI --- */}
        <div className="md:col-span-2 lg:col-span-1">
            <QRCodeCard slug={restaurant.slug} />
        </div>
      </div>

      <DailyViewsChart days={dailyViews} />
    </div>
  );
}