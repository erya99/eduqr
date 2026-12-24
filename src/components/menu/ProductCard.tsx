"use client";

import Image from "next/image";
import { useState } from "react";
import { splitLabels } from "@/lib/allergens";
import ProductDetail, { type CrossSellProduct, type DetailProduct } from "./ProductDetail";

interface ProductCardProps extends DetailProduct {
  allProducts?: CrossSellProduct[];
}

export default function ProductCard({ allProducts = [], ...product }: ProductCardProps) {
  const { name, description, price, imageUrl, variants = [], ingredients, allergens = [], tags = [], calories } = product;
  const [open, setOpen] = useState(false);
  const labels = splitLabels({ allergens, tags });
  const hasBadges = calories != null || labels.allergens.length > 0 || labels.tags.length > 0 || labels.notices.length > 0;
  const hasVariants = variants && variants.length > 0;

  const fmt = (p: number) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
      minimumFractionDigits: 0,
    }).format(p);

  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="group flex gap-4 p-4
          bg-white/80 dark:bg-gray-900/40 backdrop-blur-md
          rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer
          border border-gray-200/50 dark:border-gray-700/50
          hover:border-[var(--brand-primary)]"
      >
        {/* Görsel */}
        {imageUrl && (
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        <div className="flex flex-col justify-between flex-1 py-1">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 leading-tight mb-1">
              {name}
            </h3>
            {(ingredients || description) && (
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 line-clamp-2">
                {ingredients || description}
              </p>
            )}

            {/* Kalori + Alerjen */}
            {hasBadges && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {calories != null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs text-gray-500 border border-gray-200 dark:border-gray-700">
                    🔥 {calories} kcal
                  </span>
                )}
                {labels.notices.map((info) => (
                  <span
                    key={info.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-xs font-medium text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
                  >
                    {info.icon} {info.label}
                  </span>
                ))}
                {labels.allergens.map((info) => (
                  <span
                    key={info.id}
                    title={info.label}
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-50 border border-orange-100 text-sm dark:bg-orange-900/20 dark:border-orange-800"
                  >
                    {info.icon}
                  </span>
                ))}
                {labels.tags.map((info) => (
                  <span
                    key={info.id}
                    title={info.label}
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-50 border border-green-100 text-sm dark:bg-green-900/20 dark:border-green-800"
                  >
                    {info.icon}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-2">
            <span className="text-lg font-bold text-[var(--brand-primary)]">
              {hasVariants ? `${fmt(price)}'den Başlayan` : fmt(price)}
            </span>
            <button className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-200 hover:bg-[var(--brand-primary)] hover:text-white transition-colors">
              <span className="text-lg leading-none">+</span>
            </button>
          </div>
        </div>
      </div>

      <ProductDetail product={product} allProducts={allProducts} open={open} onOpenChange={setOpen} />
    </>
  );
}
