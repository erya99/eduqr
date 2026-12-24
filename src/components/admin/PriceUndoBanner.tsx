"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { revertLastBulkPrice } from "@/actions/price-actions";

export default function PriceUndoBanner({ batchId, summary, date }: { batchId: string; summary: string; date: string }) {
  const [pending, setPending] = useState(false);

  const handleUndo = async () => {
    setPending(true);
    try {
      const result = await revertLastBulkPrice(batchId);
      if (result.success) toast.success(result.message);
      else toast.error(result.error);
    } catch {
      toast.error("Geri alınamadı.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-800">
      <span className="text-gray-600 dark:text-gray-300">
        Son toplu güncelleme: <strong>{summary}</strong> ({date})
      </span>
      <Button size="sm" variant="outline" onClick={handleUndo} disabled={pending}>
        <Undo2 className="mr-2 h-4 w-4" /> {pending ? "Geri alınıyor..." : "Geri Al"}
      </Button>
    </div>
  );
}
