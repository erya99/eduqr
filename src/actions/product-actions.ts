"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";
import { requireOwnRestaurant } from "@/lib/owner";
import { splitLabels } from "@/lib/allergens";

const prisma = new PrismaClient();

// Yardımcı Tip
type VariantInput = { name: string; price: number };

// Bildirim alanlarını formdan okur; tanınmayan alerjen ve etiketler kaydedilmez
function readDisclosure(formData: FormData) {
  const list = (key: string): string[] => JSON.parse((formData.get(key) as string) || "[]");
  const labels = splitLabels({ allergens: list("allergens"), tags: list("tags") });
  const calories = parseInt(formData.get("calories") as string);

  return {
    ingredients: (formData.get("ingredients") as string | null)?.trim() || null,
    allergens: labels.allergens.map((a) => a.id),
    tags: [...labels.tags, ...labels.notices].map((t) => t.id),
    allergensConfirmed: formData.get("allergensConfirmed") === "true",
    calories: Number.isNaN(calories) ? null : calories,
  };
}

// --- 1. ÜRÜN SIRALAMA GÜNCELLEME ---
export async function reorderProducts(items: { id: string; order: number }[]) {
  const restaurant = await requireOwnRestaurant();

  const transaction = items.map((item) =>
    prisma.product.updateMany({
      where: { id: item.id, category: { restaurantId: restaurant.id } },
      data: { order: item.order },
    })
  );

  await prisma.$transaction(transaction);
  revalidatePath("/admin/products");
}

// --- 2. ÜRÜN OLUŞTURMA ---
export async function createProduct(formData: FormData) {
  const user = await currentUser();
  if (!user) throw new Error("Yetkisiz işlem");

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id }
  });

  if (!restaurant) throw new Error("Restoran bulunamadı");

  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);
  const categoryName = formData.get("category") as string;
  const description = formData.get("description") as string;
  const imageUrl = formData.get("image") as string;
  
  // YENİ: Porsiyon Adı (Eğer boşsa "Standart" olarak kaydeder)
  const priceLabel = formData.get("priceLabel") as string;

  // Varsayılan olarak aktif (true), eğer formdan 'false' gelirse pasif olur
  const isAvailable = formData.get("isAvailable") ? (formData.get("isAvailable") === "true") : true;

  const variantsJson = formData.get("variants") as string;
  const variants: VariantInput[] = variantsJson ? JSON.parse(variantsJson) : [];

  const disclosure = readDisclosure(formData);

  const crossSellJson = formData.get("crossSellIds") as string;
  const crossSellIds: string[] = crossSellJson ? JSON.parse(crossSellJson) : [];

  let category = await prisma.category.findFirst({
    where: { name: categoryName, restaurantId: restaurant.id }
  });

  if (!category) {
    category = await prisma.category.create({
      data: { name: categoryName, restaurantId: restaurant.id }
    });
  }

  // Yeni ürün için sıra numarasını hesapla (Listenin sonuna ekle)
  const lastProduct = await prisma.product.findFirst({
    where: { categoryId: category.id },
    orderBy: { order: 'desc' }
  });
  
  const newOrder = lastProduct ? lastProduct.order + 1 : 1;

  await prisma.product.create({
    data: {
      name,
      price, 
      description,
      imageUrl,
      priceLabel: priceLabel || "Standart", // 👈 EKLENDİ
      categoryId: category.id,
      isAvailable: isAvailable,
      ...disclosure,
      crossSellIds: crossSellIds,
      order: newOrder,
      variants: {
        create: variants.map(v => ({
            name: v.name,
            price: v.price
        }))
      }
    },
  });

  revalidatePath("/admin/products");
}

// --- 2b. HIZLI ÜRÜN EKLEME (öneri seçerken menüde olmayan ürün) ---
export async function quickAddProduct(input: { name: string; price: number; categoryName: string }) {
  const restaurant = await requireOwnRestaurant();

  const name = String(input.name).trim().slice(0, 100);
  const categoryName = String(input.categoryName).trim().slice(0, 100);
  const price = Number(input.price);
  if (!name || !categoryName || !Number.isFinite(price) || price < 0) throw new Error("Geçersiz ürün bilgisi");

  // Büyük-küçük harf farkıyla ikinci bir "İçecekler" kategorisi ya da aynı ürün açılmasın
  const same = (a: string, b: string) => a.trim().toLocaleLowerCase("tr") === b.toLocaleLowerCase("tr");
  const categories = await prisma.category.findMany({
    where: { restaurantId: restaurant.id },
    include: { products: { select: { id: true, name: true, categoryId: true, isAvailable: true, order: true } } },
  });

  for (const c of categories) {
    const existing = c.products.find((p) => same(p.name, name));
    if (existing) return { product: existing, category: { id: c.id, name: c.name } };
  }

  const found = categories.find((c) => same(c.name, categoryName));
  const category = found ?? (await prisma.category.create({
    data: {
      name: categoryName,
      restaurantId: restaurant.id,
      order: Math.max(0, ...categories.map((c) => c.order)) + 1,
    },
  }));

  const product = await prisma.product.create({
    data: {
      name,
      price,
      categoryId: category.id,
      order: Math.max(0, ...(found?.products ?? []).map((p) => p.order)) + 1,
    },
    select: { id: true, name: true, categoryId: true, isAvailable: true, order: true },
  });

  revalidatePath("/admin/products");
  return { product, category: { id: category.id, name: category.name } };
}

// --- 3. ÜRÜN GÜNCELLEME ---
export async function updateProduct(formData: FormData) {
  const user = await currentUser();
  if (!user) throw new Error("Yetkisiz işlem");

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id }
  });
  if (!restaurant) throw new Error("Restoran bulunamadı");

  const id = formData.get("id") as string;

  // Ürün bu restorana ait değilse dokunma
  const owned = await prisma.product.findFirst({
    where: { id, category: { restaurantId: restaurant.id } },
    select: { id: true }
  });
  if (!owned) throw new Error("Yetkisiz işlem");

  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);
  const description = formData.get("description") as string;
  const imageUrl = formData.get("image") as string;
  
  // YENİ: Porsiyon Adı güncelleme
  const priceLabel = formData.get("priceLabel") as string;

  const categoryName = formData.get("category") as string; // Yeni kategori adı
  const isAvailable = formData.get("isAvailable") === "true"; // Yeni durum

  const variantsJson = formData.get("variants") as string;
  const variants: VariantInput[] = variantsJson ? JSON.parse(variantsJson) : [];

  const disclosure = readDisclosure(formData);

  const crossSellJson = formData.get("crossSellIds") as string;
  const crossSellIds: string[] = crossSellJson ? JSON.parse(crossSellJson) : [];

  // Kategoriyi bul (Değiştirilmişse yeni kategoriyi bulur)
  let category = await prisma.category.findFirst({
    where: { name: categoryName, restaurantId: restaurant.id }
  });

  if (!category) {
    // Eğer kategori yoksa oluştur
    category = await prisma.category.create({
        data: { name: categoryName, restaurantId: restaurant.id }
    });
  }

  // Transaction ile güncelleme (Eski varyasyonları sil, yenileri ekle)
  await prisma.$transaction([
    prisma.productVariant.deleteMany({ where: { productId: id } }),
    prisma.product.update({
        where: { id },
        data: {
          name,
          price,
          description,
          imageUrl,
          priceLabel: priceLabel || "Standart", // 👈 EKLENDİ
          categoryId: category.id,
          isAvailable: isAvailable,
          ...disclosure,
          crossSellIds: crossSellIds,
          variants: {
            create: variants.map(v => ({
                name: v.name,
                price: v.price
            }))
          }
        },
    })
  ]);

  revalidatePath("/admin/products");
}

// --- 4. HIZLI AKTİF/PASİF ---
export async function setProductAvailability(productId: string, isAvailable: boolean) {
  const restaurant = await requireOwnRestaurant();
  const { count } = await prisma.product.updateMany({
    where: { id: productId, category: { restaurantId: restaurant.id } },
    data: { isAvailable }
  });
  if (count === 0) throw new Error("Yetkisiz işlem");
  revalidatePath("/admin/products");
}

// --- 5. ÜRÜN SİLME ---
export async function deleteProduct(formData: FormData) {
    const restaurant = await requireOwnRestaurant();
    const productId = formData.get("id") as string;
    const { count } = await prisma.product.deleteMany({
      where: { id: productId, category: { restaurantId: restaurant.id } }
    });
    if (count === 0) throw new Error("Yetkisiz işlem");
    revalidatePath("/admin/products");
}