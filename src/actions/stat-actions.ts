"use server";

import { PrismaClient } from "@prisma/client";
import { dayKey } from "@/lib/dates";

const prisma = new PrismaClient();

export async function incrementRestaurantView(restaurantId: string) {
  try {
    const date = new Date(dayKey(new Date()));
    await prisma.$transaction([
      prisma.restaurant.update({
        where: { id: restaurantId },
        data: {
          viewCount: {
            increment: 1 // Mevcut sayıyı 1 artırır (Atomic işlem)
          }
        }
      }),
      prisma.dailyStat.upsert({
        where: { restaurantId_date: { restaurantId, date } },
        create: { restaurantId, date, views: 1 },
        update: { views: { increment: 1 } }
      })
    ]);
  } catch (error) {
    console.error("Sayaç artırma hatası:", error);
    // Hata olsa bile kullanıcıya hissettirme, sessizce devam et
  }
}