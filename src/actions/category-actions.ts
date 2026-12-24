"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";
import { requireOwnRestaurant } from "@/lib/owner";

const prisma = new PrismaClient();

// --- 1. KATEGORİ SIRALAMA GÜNCELLEME (YENİ) ---
export async function reorderCategories(items: { id: string; order: number }[]) {
  const restaurant = await requireOwnRestaurant();

  // Transaction ile hepsini aynı anda güvenli şekilde güncelle
  const transaction = items.map((item) =>
    prisma.category.updateMany({
      where: { id: item.id, restaurantId: restaurant.id },
      data: { order: item.order },
    })
  );

  await prisma.$transaction(transaction);
  revalidatePath("/admin/categories");
}

// --- 2. KATEGORİ EKLEME (Resim ve Sıra Destekli) ---
export async function createCategory(formData: FormData) {
  const user = await currentUser();
  if (!user) throw new Error("Yetkisiz işlem");

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id }
  });

  if (!restaurant) throw new Error("Restoran bulunamadı");

  const name = formData.get("name") as string;
  const imageUrl = formData.get("image") as string; // Resim URL'ini al

  // Mevcut en yüksek sırayı bul (Yeni ekleneni en sona koymak için)
  const lastCategory = await prisma.category.findFirst({
    where: { restaurantId: restaurant.id },
    orderBy: { order: 'desc' }
  });

  const newOrder = lastCategory ? lastCategory.order + 1 : 1;

  await prisma.category.create({
    data: {
      name,
      imageUrl,
      restaurantId: restaurant.id,
      order: newOrder // Otomatik hesaplanan sıra numarası
    }
  });

  revalidatePath("/admin/categories");
}

// --- 3. KATEGORİ GÜNCELLEME (İsim ve Resim) ---
export async function updateCategory(formData: FormData) {
  const restaurant = await requireOwnRestaurant();

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const imageUrl = formData.get("image") as string;

  const { count } = await prisma.category.updateMany({
    where: { id, restaurantId: restaurant.id },
    data: {
      name,
      imageUrl
    }
  });
  if (count === 0) throw new Error("Yetkisiz işlem");

  revalidatePath("/admin/categories");
  revalidatePath("/admin/products"); // Ürünlerde de kategori ismi değiştiği için
}

// --- 4. KATEGORİ SİLME ---
export async function deleteCategory(formData: FormData) {
  const restaurant = await requireOwnRestaurant();

  const categoryId = formData.get("id") as string;

  const { count } = await prisma.category.deleteMany({
    where: { id: categoryId, restaurantId: restaurant.id }
  });
  if (count === 0) throw new Error("Yetkisiz işlem");

  revalidatePath("/admin/categories");
}

// --- 5. KATEGORİLERİ GETİRME ---
export async function getCategories() {
  const user = await currentUser();
  if (!user) return [];

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id }
  });

  if (!restaurant) return [];

  const categories = await prisma.category.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: { order: 'asc' } // Sıralamaya göre getir (YENİ)
  });

  return categories;
}