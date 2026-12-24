"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { applyBulkPrice } from "@/actions/price-actions";
import { isValidRule, priceLines, type PriceRule } from "@/lib/pricing";

const SELECT_CLASS =
  "h-10 rounded-md border bg-white px-3 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white";

const fmt = (n: number) => `${n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} ₺`;

interface BulkPriceDialogProps {
  products: any[];
  onClose: () => void;
  onApplied: () => void;
}

export default function BulkPriceDialog({ products, onClose, onApplied }: BulkPriceDialogProps) {
  const [type, setType] = useState<PriceRule["type"]>("percent");
  const [value, setValue] = useState("");
  const [roundTo, setRoundTo] = useState<PriceRule["roundTo"]>(0);
  const [saving, setSaving] = useState(false);

  const rule: PriceRule = { type, value: parseFloat(value), roundTo };
  const lines = isValidRule(rule) ? priceLines(products, rule) : [];

  const handleApply = async () => {
    setSaving(true);
    try {
      const expected = Object.fromEntries(lines.map((l) => [l.variantId ?? l.productId, l.oldPrice]));
      const result = await applyBulkPrice(products.map((p) => p.id), rule, expected);
      if (result.success) {
        toast.success(result.message);
        onApplied();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Fiyatlar güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Toplu fiyat güncelle</DialogTitle>
          <DialogDescription>
            Seçili {products.length} ürünün ana fiyatına ve tüm porsiyonlarına uygulanır.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="bulk-value">Zam</Label>
            <div className="flex gap-2">
              <Input
                id="bulk-value"
                type="number"
                min="0"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="10"
                className="h-10"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PriceRule["type"])}
                aria-label="Zam türü"
                className={SELECT_CLASS}
              >
                <option value="percent">%</option>
                <option value="amount">₺</option>
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="bulk-round">Yukarı yuvarla</Label>
            <select
              id="bulk-round"
              value={roundTo}
              onChange={(e) => setRoundTo(Number(e.target.value) as PriceRule["roundTo"])}
              className={SELECT_CLASS}
            >
              <option value={0}>Yuvarlama</option>
              <option value={1}>1 ₺ katına</option>
              <option value={5}>5 ₺ katına</option>
            </select>
          </div>
        </div>

        {lines.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">Yeni fiyatları görmek için zam değerini girin.</p>
        ) : (
          <ul className="max-h-64 divide-y overflow-y-auto rounded-md border text-sm dark:divide-gray-700 dark:border-gray-700">
            {lines.map((l) => (
              <li key={l.variantId ?? l.productId} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className={l.variantName ? "pl-3 text-gray-500" : "font-medium"}>
                  {l.variantName ?? l.productName}
                </span>
                <span className="whitespace-nowrap">
                  <span className="text-gray-400 line-through">{fmt(l.oldPrice)}</span>{" "}
                  <span className="font-semibold">{fmt(l.newPrice)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        <Button onClick={handleApply} disabled={saving || lines.length === 0}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Fiyatları Güncelle
        </Button>
      </DialogContent>
    </Dialog>
  );
}
