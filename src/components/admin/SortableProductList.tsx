"use client";

import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { GripVertical, Search } from "lucide-react";
import ProductActions from "@/components/admin/ProductActions";
import { reorderProducts, setProductAvailability } from "@/actions/product-actions";
import { missingInfo } from "@/lib/allergens";
import { Button } from "@/components/ui/button";
import BulkPriceDialog from "@/components/admin/BulkPriceDialog";
import { toast } from "sonner";

type StatusFilter = "all" | "active" | "passive" | "missing";

const FILTER_CLASS =
  "h-10 rounded-md border bg-white px-3 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white";

interface SortableProductListProps {
  products: any[];
  categories: any[];
  initialStatus?: StatusFilter;
}

export default function SortableProductList({ products: initialProducts, categories, initialStatus = "all" }: SortableProductListProps) {
  const allProducts = initialProducts;
  const [products, setProducts] = useState(initialProducts);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  // --- ARAMA VE FİLTRE ---
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState<StatusFilter>(initialStatus);

  const query = search.trim().toLocaleLowerCase("tr");
  const isFiltering = query !== "" || categoryId !== "all" || status !== "all";
  const missingCount = products.filter((p) => missingInfo(p).length > 0).length;

  const visibleProducts = products.filter((p) => {
    if (query && !p.name.toLocaleLowerCase("tr").includes(query)) return false;
    if (categoryId !== "all" && p.categoryId !== categoryId) return false;
    if (status === "active") return p.isAvailable;
    if (status === "passive") return !p.isAvailable;
    if (status === "missing") return missingInfo(p).length > 0;
    return true;
  });

  // --- TOPLU SEÇİM ---
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  // Filtre değişince ekranda görünmeyen ürünler seçimde kalmaz
  const selectedProducts = visibleProducts.filter((p) => selectedIds.includes(p.id));
  const allSelected = visibleProducts.length > 0 && selectedProducts.length === visibleProducts.length;

  const toggleSelected = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  // --- HIZLI AKTİF/PASİF ---
  const [pendingId, setPendingId] = useState<string | null>(null);

  const toggleAvailability = async (product: any) => {
    const next = !product.isAvailable;
    const apply = (isAvailable: boolean) =>
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, isAvailable } : p)));

    setPendingId(product.id);
    apply(next);
    try {
      await setProductAvailability(product.id, next);
      toast.success(next ? `${product.name} menüde gösteriliyor` : `${product.name} menüden gizlendi`);
    } catch {
      apply(!next);
      toast.error("Durum değiştirilemedi");
    } finally {
      setPendingId(null);
    }
  };

  const onDragEnd = async (result: DropResult) => {
    // Filtre açıkken satır numaraları gerçek sırayı göstermez
    if (!result.destination || isFiltering) return;

    const items = Array.from(products);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setProducts(items);

    const bulkUpdateData = items.map((product, index) => ({
      id: product.id,
      order: index + 1,
    }));

    try {
      await reorderProducts(bulkUpdateData);
      toast.success("Sıralama güncellendi");
    } catch (error) {
      toast.error("Sıralama kaydedilemedi");
    }
  };

  const availabilitySwitch = (product: SortableProductListProps["products"][number]) => (
    <button
      type="button"
      role="switch"
      aria-checked={product.isAvailable}
      aria-label={`${product.name} menüde göster`}
      disabled={pendingId === product.id}
      onClick={() => toggleAvailability(product)}
      className="flex items-center gap-2 py-1 text-sm font-semibold disabled:opacity-60"
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${product.isAvailable ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"}`}>
        <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${product.isAvailable ? "translate-x-4" : ""}`} />
      </span>
      {product.isAvailable ? "Görünüyor" : "Gizli"}
    </button>
  );

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün ara..."
            aria-label="Ürün ara"
            className="h-10 bg-white pl-9 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Kategori filtresi"
          className={FILTER_CLASS}
        >
          <option value="all">Tüm kategoriler</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          aria-label="Durum filtresi"
          className={FILTER_CLASS}
        >
          <option value="all">Hepsi</option>
          <option value="active">Menüde görünenler</option>
          <option value="passive">Gizli olanlar</option>
          <option value="missing">Bilgisi eksik ({missingCount})</option>
        </select>
      </div>

      {isFiltering && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {visibleProducts.length} ürün gösteriliyor. Sıralamayı değiştirmek için filtreleri temizleyin.
        </p>
      )}

      {selectedProducts.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm dark:border-blue-900 dark:bg-blue-900/20">
          <span className="font-medium">{selectedProducts.length} ürün seçildi</span>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>Temizle</Button>
            <Button size="sm" onClick={() => setPriceDialogOpen(true)}>Fiyat Güncelle</Button>
          </div>
        </div>
      )}

      {priceDialogOpen && (
        <BulkPriceDialog
          products={selectedProducts}
          onClose={() => setPriceDialogOpen(false)}
          onApplied={() => {
            setPriceDialogOpen(false);
            setSelectedIds([]);
          }}
        />
      )}

      <div className="rounded-md border bg-white dark:bg-gray-800 dark:border-gray-700">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <input
                  type="checkbox"
                  aria-label="Görünen ürünlerin tümünü seç"
                  checked={allSelected}
                  onChange={() => setSelectedIds(allSelected ? [] : visibleProducts.map((p) => p.id))}
                  className="h-4 w-4 accent-blue-600 align-middle"
                />
              </TableHead>
              <TableHead className="w-8 px-0"></TableHead>
              <TableHead>Ürün Adı</TableHead>
              <TableHead className="hidden md:table-cell">Kategori</TableHead>
              <TableHead>Fiyat</TableHead>
              <TableHead className="hidden md:table-cell">Porsiyon</TableHead>
              <TableHead className="hidden sm:table-cell">Menüde</TableHead>
              <TableHead className="hidden lg:table-cell"><span className="sr-only">İşlemler</span></TableHead>
            </TableRow>
          </TableHeader>
          
          <Droppable droppableId="products-list">
            {(provided) => (
              <TableBody {...provided.droppableProps} ref={provided.innerRef}>
                {visibleProducts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                      {isFiltering ? "Bu filtreye uyan ürün yok." : "Henüz hiç ürün eklenmemiş."}
                    </TableCell>
                  </TableRow>
                )}
                
                {visibleProducts.map((product, index) => {
                  const missing = missingInfo(product);
                  return (
                  <Draggable key={product.id} draggableId={product.id} index={index} isDragDisabled={isFiltering}>
                    {(provided) => (
                      <TableRow 
                        ref={provided.innerRef} 
                        {...provided.draggableProps}
                        className="bg-white dark:bg-gray-800"
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            aria-label={`${product.name} seç`}
                            checked={selectedIds.includes(product.id)}
                            onChange={() => toggleSelected(product.id)}
                            className="h-4 w-4 accent-blue-600 align-middle"
                          />
                        </TableCell>
                        <TableCell className="px-0">
                          <div 
                            {...provided.dragHandleProps} 
                            className={`p-2 rounded w-fit ${isFiltering ? "opacity-30 cursor-not-allowed" : "cursor-grab active:cursor-grabbing hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                          >
                            <GripVertical className="h-5 w-5 text-gray-400" />
                          </div>
                        </TableCell>

                        <TableCell className="font-medium">
                          {product.name}
                          {missing.length > 0 && (
                            <span className="block text-xs font-normal text-amber-600 dark:text-amber-400">
                              Eksik: {missing.join(", ")}
                            </span>
                          )}
                          {/* Dar ekranda düğmeler sağda kesilmesin diye adın altında durur */}
                          <div className="mt-2 space-y-2 lg:hidden">
                            <div className="sm:hidden">{availabilitySwitch(product)}</div>
                            <ProductActions product={product} categories={categories} products={allProducts} />
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{product.category.name}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.price} ₺</TableCell>
                        <TableCell className="hidden md:table-cell">
                            {product.variants.length > 0 ? (
                                <Badge variant="secondary" className="text-xs">
                                    {product.variants.length + 1} porsiyon
                                </Badge>
                            ) : (
                                <span className="text-xs text-gray-400">-</span>
                            )}
                        </TableCell>
                        
                        <TableCell className="hidden sm:table-cell">
                          {availabilitySwitch(product)}
                        </TableCell>

                        <TableCell className="hidden text-right lg:table-cell">
                          <ProductActions product={product} categories={categories} products={allProducts} />
                        </TableCell>
                      </TableRow>
                    )}
                  </Draggable>
                  );
                })}
                {provided.placeholder}
              </TableBody>
            )}
          </Droppable>
        </Table>
      </div>
    </DragDropContext>
  );
}