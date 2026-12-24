"use client";

import { useState, useEffect } from "react";
import { Category, Product, ProductVariant, Restaurant } from "@prisma/client";
import { useCenterActive } from "./useCenterActive";
import { splitLabels } from "@/lib/allergens";

interface ModernMenuProps {
  restaurant: Restaurant;
  categories: (Category & { products: (Product & { variants: ProductVariant[] })[] })[];
}

// Üründe varsa yazılması zorunlu bilgi: "Alkol ve domuz ürünü içerir"
function noticeText(notices: { id: string }[]) {
  const names = [
    ...(notices.some((n) => n.id === "alcohol") ? ["alkol"] : []),
    ...(notices.some((n) => n.id === "pork") ? ["domuz ürünü"] : []),
  ].join(" ve ");
  return names && `${names[0].toLocaleUpperCase("tr")}${names.slice(1)} içerir`;
}

function ProductInfo({ product }: { product: Product }) {
  const { allergens, tags, notices } = splitLabels(product);
  const notice = noticeText(notices);
  const details = [
    ...(allergens.length > 0 ? [`Alerjen: ${allergens.map((a) => a.label).join(", ")}`] : []),
    ...(product.calories != null ? [`${product.calories} kcal`] : []),
    ...tags.map((t) => t.label),
  ];

  return (
    <>
      {notice && <p className="mt-1.5 text-sm font-semibold text-[#a83a2a] dark:text-[#ff9b8a]">{notice}</p>}
      {details.length > 0 && <p className="mt-1.5 text-sm text-[#6f5f51] dark:text-[#b8ada0]">{details.join(" · ")}</p>}
    </>
  );
}

export default function ModernMenu({ restaurant, categories }: ModernMenuProps) {
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.id || "");
  const barRef = useCenterActive<HTMLDivElement>(activeCategory);

  // --- SCROLL TAKİBİ ---
  useEffect(() => {
    const handleScroll = () => {
      // Üst çubuğun altına ulaşan son kategori seçili sayılır
      const current = categories
        .filter((c) => {
          const section = document.getElementById(`category-${c.id}`);
          return section && section.getBoundingClientRect().top <= 150;
        })
        .pop();
      setActiveCategory(current?.id ?? categories[0]?.id ?? "");
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [categories]);

  const scrollToCategory = (id: string) => {
    const element = document.getElementById(`category-${id}`);
    if (element) {
      const offset = 80; 
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
  
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      setActiveCategory(id);
    }
  };

  const available = categories.flatMap((c) => c.products).filter((p) => p.isAvailable);
  const suggestionsFor = (product: Product) => available.filter((p) => product.crossSellIds.includes(p.id));

  const formatPrice = (price: number) => 
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0 }).format(price);

  return (
    <div className="min-h-screen bg-[#faf6ef] dark:bg-[#14110e] text-[#2e231b] dark:text-[#f5efe6]">
      
      {/* --- RESTORAN BAŞLIĞI --- */}
      <header className="relative pt-12 pb-6 px-6 text-center z-10">
        <div className="mb-2">
          <h1 className="font-serif text-4xl md:text-5xl tracking-wide">
            {restaurant.name}
          </h1>
        </div>
        {restaurant.description && (
          <p className="font-sans text-[#5a4a3d] dark:text-[#d6cdc2] mt-2 text-sm">
            {restaurant.description}
          </p>
        )}
      </header>

      {/* --- STICKY KATEGORİ BARI --- */}
      <div className="sticky top-0 z-50 bg-[#faf6ef]/95 dark:bg-[#14110e]/95 backdrop-blur-md border-y border-[#dccfbd] dark:border-[#3a322a]">
        <div ref={barRef} className="flex overflow-x-auto py-4 px-4 gap-6 no-scrollbar justify-start md:justify-center">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => scrollToCategory(cat.id)}
              aria-current={activeCategory === cat.id ? "true" : undefined}
              className={`whitespace-nowrap font-serif text-lg tracking-wide transition-colors duration-300 ${
                activeCategory === cat.id 
                  ? "text-[var(--brand-text)] border-b-2 border-current" 
                  : "text-[#6f5f51] dark:text-[#b8ada0] border-b-2 border-transparent"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* --- MENÜ İÇERİĞİ --- */}
      <div className="max-w-2xl mx-auto px-5 py-8 relative z-10">
        {categories.map((category) => (
          <section key={category.id} id={`category-${category.id}`} className="mb-12 scroll-mt-32">
            
            <h2 className="mb-4 font-serif text-[27px] leading-tight text-[var(--brand-text)]">
              {category.name}
            </h2>

            {/* Ürün Listesi: ad solda, fiyat sağda */}
            <div className="divide-y divide-[#e6ddcf] dark:divide-[#2e2720]">
              {category.products.filter(p => p.isAvailable).map((product) => {
                const suggestions = suggestionsFor(product);
                // Porsiyonlu üründe fiyatlar adın altında tek tek yazılır
                const portions = product.variants.length > 0
                  ? [{ id: "standart", name: product.priceLabel || "Standart", price: product.price }, ...product.variants]
                  : [];

                return (
                  <div key={product.id} className="py-5 font-sans leading-relaxed first:pt-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="min-w-0 break-words font-serif text-xl font-medium">{product.name}</h3>
                      {portions.length === 0 && (
                        <span className="whitespace-nowrap text-lg font-medium">
                          {formatPrice(Number(product.price))}
                        </span>
                      )}
                    </div>

                    {portions.length > 0 && (
                      <ul className="mt-1 space-y-1">
                        {portions.map((v) => (
                          <li key={v.id} className="flex items-baseline justify-between gap-4">
                            <span className="min-w-0 break-words text-base text-[#5a4a3d] dark:text-[#d6cdc2]">{v.name}</span>
                            <span className="whitespace-nowrap text-lg font-medium">{formatPrice(Number(v.price))}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Eski açıklama, işletme içeriği onaylayana kadar gösterilir */}
                    {(product.ingredients || product.description) && (
                      <p className="mt-1 text-sm text-[#5a4a3d] dark:text-[#d6cdc2]">{product.ingredients || product.description}</p>
                    )}

                    <ProductInfo product={product} />

                    {suggestions.length > 0 && (
                      <p className="mt-1.5 text-sm text-[var(--brand-text)]">
                        Yanına: {suggestions.map((p) => `${p.name} (${formatPrice(Number(p.price))})`).join(", ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {categories.length === 0 && (
            <div className="text-center py-20 font-serif text-[#6f5f51] dark:text-[#b8ada0]">
                Menü hazırlanıyor...
            </div>
        )}
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}