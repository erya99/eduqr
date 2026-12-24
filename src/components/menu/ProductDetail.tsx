"use client";

import Image from "next/image";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { splitLabels } from "@/lib/allergens";

export interface CrossSellProduct {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
}

export interface DetailProduct {
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  variants?: { name: string; price: number }[];
  ingredients?: string | null;
  allergens?: string[];
  allergensConfirmed?: boolean;
  tags?: string[];
  priceLabel?: string | null;
  calories?: number | null;
  crossSellIds?: string[];
}

interface ProductDetailProps {
  product: DetailProduct;
  allProducts?: CrossSellProduct[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const fmt = (p: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(p);

/** Ürüne dokununca alttan açılan ayrıntı. Kartlar ve menü araması ortak kullanır. */
export default function ProductDetail({ product, allProducts = [], open, onOpenChange }: ProductDetailProps) {
  const {
    name,
    description,
    price,
    imageUrl,
    variants = [],
    ingredients,
    allergens = [],
    allergensConfirmed = false,
    tags = [],
    priceLabel,
    calories,
    crossSellIds = [],
  } = product;
  const crossSellProducts = allProducts.filter((p) => crossSellIds.includes(p.id));
  const labels = splitLabels({ allergens, tags });
  const hasBadges = calories != null || labels.allergens.length > 0 || labels.tags.length > 0 || labels.notices.length > 0;
  const hasVariants = variants.length > 0;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm pb-8">
          {/* Ürün Görseli */}
          {imageUrl && (
            <div className="relative w-full h-52 overflow-hidden rounded-t-2xl">
              <Image src={imageUrl} alt={name} fill className="object-cover" />
            </div>
          )}

          <div className="px-4 pt-4">
            <DrawerHeader className="px-0 pt-0">
              <DrawerTitle className="text-2xl font-bold">{name}</DrawerTitle>
            </DrawerHeader>

            {/* Kalori + Alerjenler */}
            {hasBadges && (
              <div className="flex flex-wrap gap-2 mb-4">
                {calories != null && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-300">
                    🔥 {calories} kcal
                  </span>
                )}
                {labels.notices.map((info) => (
                  <span
                    key={info.id}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-sm font-medium text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
                  >
                    {info.icon} {info.label}
                  </span>
                ))}
                {labels.tags.map((info) => (
                  <span
                    key={info.id}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-50 border border-green-100 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-300"
                  >
                    {info.icon} {info.label}
                  </span>
                ))}
                {labels.allergens.map((info) => (
                  <span
                    key={info.id}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-sm text-orange-700 dark:bg-orange-900/20 dark:text-orange-300"
                  >
                    {info.icon} {info.label}
                  </span>
                ))}
              </div>
            )}

            {/* Eski açıklama: işletme içeriği onaylayana kadar gösterilir */}
            {!ingredients && description && (
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 leading-relaxed">
                {description}
              </p>
            )}

            {/* İçindekiler ve alerjen beyanı */}
            {ingredients && (
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 leading-relaxed">
                <span className="font-semibold">İçindekiler:</span> {ingredients}
              </p>
            )}
            {allergensConfirmed && labels.allergens.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                İşletme bu ürün için alerjen bildirmedi.
              </p>
            )}

            {/* Fiyat / Varyasyonlar */}
            <div className="space-y-2 mt-2">
              {!hasVariants ? (
                <div className="flex justify-between items-center p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <span className="font-medium">{priceLabel || "Standart"}</span>
                  <span className="font-bold text-[var(--brand-primary)] text-lg">
                    {fmt(price)}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                    <span className="font-medium">{priceLabel || "Standart"}</span>
                    <span className="font-bold text-[var(--brand-primary)]">
                      {fmt(price)}
                    </span>
                  </div>
                  {variants.map((variant, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700"
                    >
                      <span className="font-medium">{variant.name}</span>
                      <span className="font-bold text-[var(--brand-primary)]">
                        {fmt(Number(variant.price))}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Çapraz Satış */}
            {crossSellProducts.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
                  Bununla İyi Gider
                </p>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {crossSellProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex-shrink-0 w-24 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                    >
                      {p.imageUrl && (
                        <div className="relative w-full h-20">
                          <Image src={p.imageUrl} alt={p.name} fill className="object-cover" />
                        </div>
                      )}
                      <div className="p-1.5">
                        <p className="text-xs font-medium text-gray-800 dark:text-gray-200 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-[var(--brand-primary)] font-bold">
                          {new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(p.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => onOpenChange(false)}
              className="w-full mt-6 h-12 rounded-xl bg-[var(--brand-primary)] text-white font-bold text-base hover:opacity-90 transition-opacity"
            >
              Kapat
            </button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
