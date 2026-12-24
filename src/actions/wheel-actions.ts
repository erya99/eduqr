"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireOwnRestaurant } from "@/lib/owner";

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

// 5. Kupon Oluştur (YENİ EKLENDİ - Hata Çözümü İçin)
export async function createCoupon(wheelItemId: string) {
  // Şimdilik sadece logluyoruz. 
  // İleride veritabanına 'Coupon' modeli eklersek burayı güncelleriz.
  console.log("Kupon Kazanıldı! Ödül ID:", wheelItemId);
  
  return { success: true };
}