"use client";

import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { quickAddProduct } from "@/actions/product-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Option = { id: string; name: string; categoryId: string; isAvailable?: boolean };
type Category = { id: string; name: string };

const NEW_CATEGORY = "__new__";
const lower = (text: string) => text.trim().toLocaleLowerCase("tr");

export default function SuggestionPicker({
  products,
  categories,
  ownCategoryId,
  initialIds = [],
}: {
  products: Option[];
  categories: Category[];
  ownCategoryId?: string;
  initialIds?: string[];
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [search, setSearch] = useState("");

  // Buradan eklenenler, sayfa verisi yenilenene kadar listede tutulur
  const [added, setAdded] = useState<{ product: Option; category: Category }[]>([]);
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const options = [...products, ...added.map((a) => a.product).filter((a) => !products.some((p) => p.id === a.id))];
  const allCategories = [
    ...categories,
    ...added.map((a) => a.category).filter((a, i, all) => !categories.some((c) => c.id === a.id) && all.findIndex((x) => x.id === a.id) === i),
  ];
  // Pizzanın yanına genelde pizza değil içecek önerilir: ürünün kendi kategorisi en sonda
  const sortedCategories = [
    ...allCategories.filter((c) => c.id !== ownCategoryId),
    ...allCategories.filter((c) => c.id === ownCategoryId),
  ];

  const selected = selectedIds.flatMap((id) => options.find((o) => o.id === id) ?? []);
  const query = lower(search);
  const matches = options.filter((o) => !selectedIds.includes(o.id) && lower(o.name).includes(query));
  const canAdd = query !== "" && !options.some((o) => lower(o.name) === query);

  const select = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSearch("");
  };

  const add = async () => {
    const categoryName = categoryId === NEW_CATEGORY ? newCategory.trim() : allCategories.find((c) => c.id === categoryId)?.name;
    const amount = Number(price.replace(",", "."));
    if (!categoryName) return void toast.error("Kategori seçin.");
    if (price.trim() === "" || !Number.isFinite(amount) || amount < 0) return void toast.error("Geçerli bir fiyat yazın.");

    setIsAdding(true);
    try {
      const result = await quickAddProduct({ name: search.trim(), price: amount, categoryName });
      setAdded((prev) => [...prev, result]);
      select(result.product.id);
      setPrice("");
      setCategoryId("");
      setNewCategory("");
      toast.success(`${result.product.name} menüye eklendi ve seçildi`);
    } catch (error) {
      console.error("Hızlı ürün ekleme hatası:", error);
      toast.error("Ürün eklenemedi.");
    } finally {
      setIsAdding(false);
    }
  };

  // Enter tuşu ürün formunu kaydetmesin
  const onEnter = (run: () => void) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!isAdding) run();
  };

  return (
    <div className="grid gap-2 pt-2">
      <Label htmlFor="suggestion-search" className="dark:text-gray-200">Yanında Önerilecek Ürünler</Label>
      <p className="text-[10px] text-gray-500 dark:text-gray-400">
        Müşteri bu ürünü açınca altında gösterilir. Örn: pizzanın yanında ayran.
      </p>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-label={`${p.name} önerisini kaldır`}
              onClick={() => setSelectedIds((prev) => prev.filter((id) => id !== p.id))}
              className="flex items-center gap-1 rounded-full border border-green-500 bg-green-100 px-3 py-1.5 text-sm text-green-700 dark:bg-green-900/40 dark:text-green-300"
            >
              {p.name}
              <X className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      )}

      <Input
        id="suggestion-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={onEnter(() => {
          const exact = matches.find((m) => lower(m.name) === query);
          if (exact) select(exact.id);
        })}
        placeholder="Ürün ara ya da yeni ürün yaz"
        autoComplete="off"
        className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />

      {matches.length > 0 && (
        <div className="max-h-56 space-y-3 overflow-y-auto rounded-md border border-border p-3">
          {sortedCategories.map((category) => {
            const items = matches.filter((m) => m.categoryId === category.id);
            if (items.length === 0) return null;
            return (
              <div key={category.id}>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">{category.name}</p>
                <div className="flex flex-wrap gap-2">
                  {items.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => select(p.id)}
                      className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      {p.name}
                      {p.isAvailable === false && " (pasif)"}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {canAdd && (
        <div className="grid gap-2 rounded-md border border-dashed border-border p-3">
          <p className="text-sm dark:text-gray-200">
            <strong>{search.trim()}</strong> menünüzde yok. Fiyatını yazıp kategorisini seçin; menünüze de eklenir.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Input
              aria-label="Yeni ürünün fiyatı"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              onKeyDown={onEnter(add)}
              placeholder="Fiyat (₺)"
              className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
            <select
              aria-label="Yeni ürünün kategorisi"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="">Kategori seçin</option>
              {allCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
              <option value={NEW_CATEGORY}>+ Yeni kategori</option>
            </select>
          </div>
          {categoryId === NEW_CATEGORY && (
            <Input
              aria-label="Yeni kategorinin adı"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={onEnter(add)}
              placeholder="Örn: İçecekler"
              className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          )}
          <Button type="button" variant="outline" size="sm" disabled={isAdding} onClick={add} className="justify-self-start">
            {isAdding ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Plus className="mr-1 h-4 w-4" />}
            Ekle ve seç
          </Button>
        </div>
      )}

      <input type="hidden" name="crossSellIds" value={JSON.stringify(selected.map((p) => p.id))} />
    </div>
  );
}
