"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Yanlışlıkla dokununca veri silinmesin diye tüm silme düğmeleri önce sorar.
// blockedReason verilirse silme kapalıdır ve nedeni gösterilir.
export default function ConfirmDeleteButton({
  name,
  description = "Silinen bilgi geri gelmez.",
  blockedReason,
  onDelete,
}: {
  name: string;
  description?: string;
  blockedReason?: string;
  onDelete: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete();
      toast.success(`${name} silindi`);
      setOpen(false);
    } catch (error) {
      console.error("Silme hatası:", error);
      toast.error("Silinemedi. İnternetinizi kontrol edip tekrar deneyin.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" aria-label={`${name} sil`} className="h-10 px-3 text-red-600 hover:text-red-700">
          <Trash2 className="mr-1.5 h-4 w-4" /> Sil
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>{blockedReason ? `${name} şu an silinemez` : `${name} silinsin mi?`}</AlertDialogTitle>
          <AlertDialogDescription className="text-base">{blockedReason ?? description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="h-11">{blockedReason ? "Tamam" : "Vazgeç"}</AlertDialogCancel>
          {!blockedReason && (
            <Button type="button" disabled={isDeleting} onClick={handleDelete} className="h-11 bg-red-600 text-white hover:bg-red-700">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Evet, sil
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
