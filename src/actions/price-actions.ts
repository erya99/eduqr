"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireOwnRestaurant } from "@/lib/owner";
import { isValidRule, priceLines, ruleLabel, type PriceRule } from "@/lib/pricing";

const prisma = new PrismaClient();

type Result = { success: true; message: string } | { success: false; error: string };

const STALE = "Fiyatlar bu arada değişmiş. Sayfayı yenileyip tekrar deneyin.";
class StaleError extends Error {}

// `expected`: önizlemede gösterilen eski fiyatlar (ürün veya porsiyon kimliği -> fiyat)
export async function applyBulkPrice(
  productIds: string[],
  rule: PriceRule,
  expected: Record<string, number>,
): Promise<Result> {
  const restaurant = await requireOwnRestaurant();
  if (!isValidRule(rule)) return { success: false, error: "Geçerli bir zam değeri girin." };

  const rows = await prisma.product.findMany({
    where: { id: { in: productIds }, category: { restaurantId: restaurant.id } },
    include: { variants: true },
  });
  if (rows.length === 0) return { success: false, error: "Ürün seçilmedi." };

  const lines = priceLines(
    rows.map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price),
      variants: p.variants.map((v) => ({ id: v.id, name: v.name, price: Number(v.price) })),
    })),
    rule,
  );
  const isStale =
    rows.length !== new Set(productIds).size ||
    lines.length !== Object.keys(expected).length ||
    lines.some((l) => expected[l.variantId ?? l.productId] !== l.oldPrice);
  if (isStale) return { success: false, error: STALE };

  const summary = `${rows.length} ürüne ${ruleLabel(rule)}`;
  try {
    await prisma.$transaction(async (tx) => {
      for (const l of lines) {
        const { count } = l.variantId
          ? await tx.productVariant.updateMany({
              where: { id: l.variantId, price: l.oldPrice },
              data: { price: l.newPrice },
            })
          : await tx.product.updateMany({
              where: { id: l.productId, price: l.oldPrice },
              data: { price: l.newPrice },
            });
        if (count === 0) throw new StaleError();
      }
      await tx.priceBatch.create({
        data: {
          summary,
          restaurantId: restaurant.id,
          changes: {
            create: lines.map(({ productId, variantName, oldPrice, newPrice }) => ({
              productId, variantName, oldPrice, newPrice,
            })),
          },
        },
      });
    }, { timeout: 30_000 });
  } catch (error) {
    if (error instanceof StaleError) return { success: false, error: STALE };
    console.error("Toplu fiyat hatası:", error);
    return { success: false, error: "Fiyatlar güncellenemedi, hiçbir fiyat değişmedi." };
  }

  revalidatePath("/admin/products");
  return { success: true, message: `${summary} yapıldı.` };
}

// Yalnızca en son toplu güncelleme geri alınabilir
export async function revertLastBulkPrice(batchId: string): Promise<Result> {
  const restaurant = await requireOwnRestaurant();
  const last = await prisma.priceBatch.findFirst({
    where: { restaurantId: restaurant.id, revertedAt: null },
    orderBy: { createdAt: "desc" },
    include: { changes: true },
  });
  if (!last || last.id !== batchId) return { success: false, error: STALE };

  let skipped = 0;
  try {
    await prisma.$transaction(async (tx) => {
      const { count: claimed } = await tx.priceBatch.updateMany({
        where: { id: last.id, revertedAt: null },
        data: { revertedAt: new Date() },
      });
      if (claimed === 0) throw new StaleError();

      for (const c of last.changes) {
        const own = { category: { restaurantId: restaurant.id } };
        // Güncellemeden sonra elle değiştirilen fiyatlara dokunulmaz.
        // Ürün kaydedilince porsiyonlar yeniden oluştuğu için ada göre bulunur.
        const { count } = c.variantName !== null
          ? await tx.productVariant.updateMany({
              where: { productId: c.productId, name: c.variantName, price: c.newPrice, product: own },
              data: { price: c.oldPrice },
            })
          : await tx.product.updateMany({
              where: { id: c.productId, price: c.newPrice, ...own },
              data: { price: c.oldPrice },
            });
        if (count === 0) skipped++;
      }
    }, { timeout: 30_000 });
  } catch (error) {
    if (error instanceof StaleError) return { success: false, error: STALE };
    console.error("Fiyat geri alma hatası:", error);
    return { success: false, error: "Geri alınamadı, hiçbir fiyat değişmedi." };
  }

  revalidatePath("/admin/products");
  return {
    success: true,
    message: skipped > 0
      ? `Geri alındı. Sonradan değişen ${skipped} fiyata dokunulmadı.`
      : "Eski fiyatlara dönüldü.",
  };
}
