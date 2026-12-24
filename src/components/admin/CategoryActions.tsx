"use client";

import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { deleteCategory } from "@/actions/category-actions";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";
import CategoryForm from "./CategoryForm";
import ConfirmDeleteButton from "./ConfirmDeleteButton";

export default function CategoryActions({ category }: { category: any }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      {/* --- DÜZENLEME BUTONU (SHEET) --- */}
      <Sheet open={open} onOpenChange={setOpen} modal={false}>
        <SheetTrigger asChild>
          <Button variant="outline" className="h-10 px-3" aria-label={`${category.name} düzenle`}>
            <Pencil className="mr-1.5 h-4 w-4 text-blue-600" /> Düzenle
          </Button>
        </SheetTrigger>
        
        <SheetContent 
            className="w-full overflow-y-auto sm:max-w-md"
            onInteractOutside={(e) => e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>Kategoriyi Düzenle</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <CategoryForm category={category} onClose={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* --- SİLME BUTONU --- */}
      <ConfirmDeleteButton
        name={category.name}
        blockedReason={
          category._count?.products > 0
            ? `Bu kategoride ${category._count.products} ürün var. Önce Ürünler sayfasından bu ürünleri başka kategoriye taşıyın ya da silin.`
            : undefined
        }
        onDelete={() => {
          const formData = new FormData();
          formData.set("id", category.id);
          return deleteCategory(formData);
        }}
      />
    </div>
  );
}