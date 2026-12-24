"use client";

import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { deleteProduct } from "@/actions/product-actions";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import ProductForm from "./ProductForm";
import ConfirmDeleteButton from "./ConfirmDeleteButton";
import { useState } from "react";

// categories prop'unu karşılıyoruz
export default function ProductActions({ product, categories, products = [] }: { product: any, categories: any[], products?: any[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-2 lg:justify-end">
      <Sheet open={open} onOpenChange={setOpen} modal={false}>
        <SheetTrigger asChild>
          <Button variant="outline" className="h-10 px-3" aria-label={`${product.name} düzenle`}>
            <Pencil className="mr-1.5 h-4 w-4 text-blue-600" /> Düzenle
          </Button>
        </SheetTrigger>
        
        <SheetContent 
            className="w-full overflow-y-auto text-left sm:max-w-md"
            onInteractOutside={(e) => e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>Ürünü Düzenle</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
             {/* Listeyi Forma iletiyoruz */}
            <ProductForm product={product} categories={categories} products={products} onUpdated={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmDeleteButton
        name={product.name}
        description="Ürün menünüzden tamamen silinir ve geri gelmez. Geçici olarak kaldırmak istiyorsanız silmek yerine gizleyin."
        onDelete={() => {
          const formData = new FormData();
          formData.set("id", product.id);
          return deleteProduct(formData);
        }}
      />
    </div>
  );
}