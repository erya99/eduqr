"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import ProductDetail from "./ProductDetail";
import { barItemClass } from "./barItem";
import { filterMenu, FilterableProduct } from "@/lib/menu-filter";

interface Message {
  role: "user" | "bot";
  text: string;
  products?: FilterableProduct[];
  showCategories?: boolean;
  showAll?: boolean;
}

const SUGGESTIONS = [
  "Glutensiz ürünler",
  "100 TL altı",
  "Vegan seçenekler",
  "En ucuz",
  "Acısız",
  "Düşük kalori",
];

const fmt = (p: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 0,
  }).format(p);

export default function MenuChatbot({ products }: { products: FilterableProduct[] }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [detail, setDetail] = useState<FilterableProduct | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const categories = [...new Set(products.map((p) => p.categoryName).filter((c): c is string => !!c))];
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text: "Ne arıyorsunuz? Yazın ya da aşağıdan seçin.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (query: string) => {
    if (!query.trim()) return;

    const result = filterMenu(query, products);

    setMessages((prev) => [
      ...prev,
      { role: "user", text: query },
      { role: "bot", text: result.message, products: result.products, showCategories: result.showCategories },
    ]);
    setInput("");
  };

  const showCategory = (name: string) => {
    const inCategory = products.filter((p) => p.categoryName === name);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: name },
      { role: "bot", text: `${name}: ${inCategory.length} ürün`, products: inCategory },
    ]);
  };

  return (
    <>
      {/* Alt çubuktaki düğme */}
      <button
        onClick={() => setOpen(true)}
        className={barItemClass}
      >
        <Search size={22} />
        Ara
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <div className="relative w-full max-w-sm h-[80dvh] sm:h-[600px] bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Search size={20} className="text-[var(--brand-primary)]" />
                <p className="font-bold text-lg text-gray-900 dark:text-white">Menüde ara</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Kapat"
                className="p-2 text-gray-500 hover:text-gray-600 dark:hover:text-gray-200 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] ${msg.role === "user" ? "" : "w-full"}`}>
                    <div
                      className={`px-4 py-2 rounded-2xl text-sm ${
                        msg.role === "user"
                          ? "bg-[var(--brand-primary)] text-white rounded-br-sm"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-sm"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Ürün kartları */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {(msg.showAll ? msg.products : msg.products.slice(0, 5)).map((p) => (
                          <button
                            type="button"
                            key={p.id}
                            onClick={() => {
                              setDetail(p);
                              setDetailOpen(true);
                            }}
                            className="flex w-full items-center gap-3 p-3 text-left bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                          >
                            {p.imageUrl && (
                              <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                <Image src={p.imageUrl} alt={p.name} fill className="object-cover" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{p.name}</p>
                              {p.categoryName && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{p.categoryName}</p>
                              )}
                              {p.calories != null && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">🔥 {p.calories} kcal</p>
                              )}
                            </div>
                            <span className="text-sm font-bold text-[var(--brand-primary)] flex-shrink-0">
                              {fmt(p.price)}
                            </span>
                          </button>
                        ))}
                        {msg.products.length > 5 && !msg.showAll && (
                          <button
                            type="button"
                            onClick={() => setMessages((prev) => prev.map((m, n) => (n === i ? { ...m, showAll: true } : m)))}
                            className="w-full py-3 rounded-xl text-sm font-semibold text-[var(--brand-primary)] bg-gray-100 dark:bg-gray-800"
                          >
                            {msg.products.length - 5} ürün daha göster
                          </button>
                        )}
                      </div>
                    )}

                    {msg.showCategories && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {categories.map((c) => (
                          <button
                            type="button"
                            key={c}
                            onClick={() => showCategory(c)}
                            className="px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-800 dark:text-gray-100"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Öneriler */}
            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex gap-2 overflow-x-auto">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="flex-shrink-0 px-4 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 hover:bg-[var(--brand-primary)] hover:text-white transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
                placeholder="Örn: çorba, glutensiz, 100 TL altı"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-base outline-none focus:border-[var(--brand-primary)] text-gray-900 dark:text-white"
              />
              <button
                onClick={() => handleSend(input)}
                aria-label="Ara"
                className="w-11 h-11 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center hover:opacity-90 transition-opacity flex-shrink-0"
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <ProductDetail product={detail} allProducts={products} open={detailOpen} onOpenChange={setDetailOpen} />
      )}
    </>
  );
}
