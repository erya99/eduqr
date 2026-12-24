"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";
import ProductForm from "./ProductForm";

// categories prop'unu karşılıyoruz
export default function ProductAddButton({ categories, products = [] }: { categories: any[], products?: any[] }) {
  // Her kayıttan sonra form sıfırlanır; alerjen seçimi ve onayı sonraki ürüne taşınmaz
  const [formKey, setFormKey] = useState(0);

  return (
    <Sheet modal={false}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Yeni Ürün Ekle
        </Button>
      </SheetTrigger>
      
      <SheetContent 
        className="w-full overflow-y-auto sm:max-w-md" 
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle>Yeni Ürün Ekle</SheetTitle>
        </SheetHeader>
        <div className="mt-4">
          {/* Listeyi Forma iletiyoruz */}
          <ProductForm key={formKey} categories={categories} products={products} onCreated={() => setFormKey((k) => k + 1)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}