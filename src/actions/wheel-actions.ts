"use server";

import { Prisma, PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireOwnRestaurant } from "@/lib/owner";
import { COUPON_DAYS, pickWeighted, randomCode } from "@/lib/coupons";

const prisma = new PrismaClient();

// 1. Ödül Ekle
export async function createWheelItem(restaurantId: string, formData: FormData) {
  const restaurant = await requireOwnRestaurant();
  if (restaurant.id !== restaurantId) throw new Error("Yetkisiz işlem");

  const label = formData.get("label") as string;
  const percentage = parseInt(formData.get("percentage") as string);

  await prisma.wheelItem.create({
    data: {
      restaurantId,
      label,
      percentage: percentage || 10,
      color: "#" + Math.floor(Math.random()*16777215).toString(16),
      isActive: true
    }
  });

  revalidatePath("/admin/marketing");
}

// 2. Ödül Sil
export async function deleteWheelItem(itemId: string) {
  const restaurant = await requireOwnRestaurant();
  const { count } = await prisma.wheelItem.deleteMany({ where: { id: itemId, restaurantId: restaurant.id } });
  if (count === 0) throw new Error("Yetkisiz işlem");
  revalidatePath("/admin/marketing");
}

// 3. Durum Değiştir
export async function toggleWheelItemStatus(itemId: string, currentStatus: boolean) {
  const restaurant = await requireOwnRestaurant();
  const { count } = await prisma.wheelItem.updateMany({
    where: { id: itemId, restaurantId: restaurant.id },
    data: { isActive: !currentStatus }
  });
  if (count === 0) throw new Error("Yetkisiz işlem");
  revalidatePath("/admin/marketing");
}

// 4. Müşteri İçin Ödülleri Getir
export async function getWheelItems(slug: string) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug },
    include: { 
      wheelItems: {
        where: { isActive: true },
        orderBy: { percentage: 'asc' }
      } 
    }
  });
  
  return restaurant?.wheelItems || [];
}

// 5. Çarkı Çevir: ödülü sunucu seçer ve kupon oluşturur
export async function spinWheel(restaurantId: string) {
  const items = await prisma.wheelItem.findMany({
    where: { restaurantId, isActive: true, restaurant: { isActive: true } },
  });
  const item = pickWeighted(items);
  if (!item) return null;

  const expiresAt = new Date(Date.now() + COUPON_DAYS * 24 * 60 * 60 * 1000);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const { code } = await prisma.coupon.create({
        data: { restaurantId, label: item.label, code: randomCode(), expiresAt },
      });
      return { itemId: item.id, code, label: item.label, expiresAt: expiresAt.getTime() };
    } catch (error) {
      // Aynı kod bu restoranda varsa yenisini dene
      const isDuplicate = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!isDuplicate) throw error;
    }
  }
  throw new Error("Kupon kodu üretilemedi");
}

// 6. Kuponu Kullanıldı İşaretle / Geri Al
export async function setCouponUsed(couponId: string, used: boolean) {
  const restaurant = await requireOwnRestaurant();
  const { count } = await prisma.coupon.updateMany({
    where: used
      ? { id: couponId, restaurantId: restaurant.id, usedAt: null, expiresAt: { gt: new Date() } }
      : { id: couponId, restaurantId: restaurant.id },
    data: { usedAt: used ? new Date() : null },
  });
  revalidatePath("/admin/marketing");
  return count > 0
    ? { success: true as const }
    : { success: false as const, error: "Bu kupon kullanılmış, süresi dolmuş ya da bulunamadı." };
}
