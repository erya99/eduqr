"use client";

import { createProduct, updateProduct } from "@/actions/product-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Check, Plus, Trash2, X, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import UploadWidget from "@/components/admin/UploadWidget";
import SuggestionPicker from "@/components/admin/SuggestionPicker";
import Image from "next/image";
import { toast } from "sonner";
import { findCalories } from "@/lib/calories-db";
import { ALLERGENS, LEGACY_SEA, NOTICES, PRODUCT_TAGS, splitLabels, type AllergenInfo } from "@/lib/allergens";

function OptionChip({ item, selected, onClick }: { item: AllergenInfo; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 text-left text-sm border transition-all ${item.examples || item.formLabel ? "rounded-lg" : "rounded-full"} ${
        selected
          ? "bg-blue-100 border-blue-600 font-medium text-blue-800 ring-1 ring-blue-600 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-500"
          : "bg-gray-50 border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
    >
      <span>{selected ? <Check className="h-5 w-5" strokeWidth={3} /> : item.icon}</span>
      <span>
        {item.formLabel ?? item.label}
        {item.examples && <span className="block text-xs opacity-75">{item.examples}</span>}
      </span>
    </button>
  );
}

export default function ProductForm({ product, categories = [], products = [], onCreated, onUpdated }: { product?: any, categories?: any[], products?: any[], onCreated?: () => void, onUpdated?: () => void }) {
  const action = product ? updateProduct : createProduct;
  
  const [imageUrl, setImageUrl] = useState(product?.imageUrl || "");
  const [variants, setVariants] = useState<{name: string, price: string}[]>(
    product?.variants?.map((v: any) => ({ name: v.name, price: v.price.toString() })) || []
  );
  
  // --- Durum için State ---
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable === false ? "false" : "true");
  
  // --- Alerjen ve etiketler için State ---
  const initialLabels = splitLabels(product ?? {});
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(initialLabels.allergens.map((a) => a.id));
  const [selectedTags, setSelectedTags] = useState<string[]>(
    [...initialLabels.tags, ...initialLabels.notices].map((t) => t.id)
  );
  // Eski açıklama yazısı, işletme onaylamadan "içindekiler" beyanı sayılmaz
  const [content, setContent] = useState<string>(product?.ingredients || product?.description || "");
  const [contentConfirmed, setContentConfirmed] = useState<boolean>(!!product?.ingredients || !product?.description);
  const [allergensConfirmed, setAllergensConfirmed] = useState<boolean>(product?.allergensConfirmed ?? false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  // Porsiyon adı yalnız birden fazla porsiyon varsa ya da daha önce yazılmışsa sorulur
  const [priceLabel, setPriceLabel] = useState<string>(product?.priceLabel ?? "");
  const [hadPriceLabel] = useState(!!product?.priceLabel && product.priceLabel !== "Standart");
  const showPriceLabel = variants.length > 0 || hadPriceLabel;

  const [hasOptional] = useState(
    !!product && (product.crossSellIds?.length > 0 || initialLabels.tags.length > 0 || product.isAvailable === false)
  );

  const otherProducts = products.filter((p) => p.id !== product?.id);
  const [calories, setCalories] = useState<string>(product?.calories?.toString() ?? "");
  const [calorieSuggestion, setCalorieSuggestion] = useState<number | null>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const suggestion = findCalories(e.target.value);
    setCalorieSuggestion(suggestion);
  };

  // --- VARYASYON FONKSİYONLARI ---
  const addVariant = () => setVariants([...variants, { name: "", price: "" }]);
  const removeVariant = (index: number) => setVariants(variants.filter((_, i) => i !== index));
  const updateVariant = (index: number, field: "name" | "price", value: string) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  // --- ALERJEN VE ETİKET SEÇİMİ ---
  const toggle = (id: string) => (prev: string[]) =>
    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  const toggleAllergen = (id: string) => setSelectedAllergens(toggle(id));
  const toggleTag = (id: string) => setSelectedTags(toggle(id));

  // --- RESİM YÜKLEME ---
  const handleUpload = (result: any) => {
    if (result.info && result.info.secure_url) {
        setImageUrl(result.info.secure_url);
    }
  };

  return (
    <form 
      action={async (formData) => {
        setIsSubmitting(true);
        try {
            // Manuel state'leri forma ekle
            if (imageUrl) formData.set("image", imageUrl);
            if (variants.length > 0) formData.set("variants", JSON.stringify(variants));
            
            // formData inputlardan gelen verileri zaten içeriyor (name, price, priceLabel vb.)
            
            await action(formData);
            toast.success(product ? "Kaydedildi" : "Ürün menüye eklendi");
            if (product) onUpdated?.();
            else onCreated?.();
        } catch (error) {
            console.error("Form Hatası:", error);
            toast.error("Kaydedilemedi. İnternetinizi kontrol edip tekrar deneyin.");
        } finally {
            setIsSubmitting(false);
        }
      }} 
      className="grid gap-4 py-4"
    >
      {product && <input type="hidden" name="id" value={product.id} />}

      {/* --- ÜRÜN ADI --- */}
      <div className="grid gap-2">
        <Label htmlFor="name" className="dark:text-gray-200">Ürün Adı</Label>
        <Input
          id="name"
          name="name"
          defaultValue={product?.name}
          required
          onChange={handleNameChange}
          className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      {/* --- FİYAT --- */}
      <div className="grid gap-2">
        <Label htmlFor="price" className="dark:text-gray-200">Fiyat (₺)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={product ? Number(product.price) : ""}
          placeholder="Örn: 150"
          required
          className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      {/* --- KATEGORİ --- */}
      <div className="grid gap-2">
        <Label className="dark:text-gray-200">Kategori</Label>
        <Select name="category" required defaultValue={product?.category?.name}>
          <SelectTrigger className="dark:bg-gray-900 dark:border-gray-700 dark:text-white">
            <SelectValue placeholder="Kategori seçin" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-900 dark:border-gray-700">
            {categories.length === 0 ? (
                <div className="p-2 text-sm text-gray-500 text-center">Önce kategori ekleyin</div>
            ) : (
                categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name} className="dark:text-white dark:focus:bg-gray-800">
                      {cat.name}
                  </SelectItem>
                ))
            )}
          </SelectContent>
        </Select>
      </div>

      {/* --- VARYASYONLAR --- */}
      <div className="border p-4 rounded-lg bg-gray-50 dark:bg-gray-900 dark:border-gray-700 space-y-3 mt-2">
        <div className="flex items-center justify-between gap-3">
            <div>
              <Label className="font-semibold dark:text-gray-200">Başka porsiyonu var mı?</Label>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Örn: 1.5 porsiyon, içecekte büyük boy. Yoksa boş bırakın.</p>
            </div>
            <Button type="button" variant="outline" onClick={addVariant} className="shrink-0 dark:bg-gray-800 dark:text-white dark:border-gray-600">
                <Plus className="w-4 h-4 mr-1" /> Porsiyon ekle
            </Button>
        </div>
        {/* Tek porsiyon varsa ad sorulmaz */}
        {showPriceLabel ? (
          <div className="grid gap-1.5">
            <Label htmlFor="priceLabel" className="text-sm dark:text-gray-200">Yukarıdaki fiyat hangi porsiyonun?</Label>
            <Input
              id="priceLabel"
              name="priceLabel"
              value={priceLabel}
              onChange={(e) => setPriceLabel(e.target.value)}
              placeholder="Örn: 1 porsiyon"
              className="dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            />
          </div>
        ) : (
          <input type="hidden" name="priceLabel" value={priceLabel} />
        )}
        {variants.map((variant, index) => (
            <div key={index} className="flex gap-2 items-end">
                <Input 
                    aria-label="Porsiyon adı"
                    placeholder="Örn: 1.5 porsiyon" 
                    value={variant.name} 
                    onChange={(e) => updateVariant(index, "name", e.target.value)}
                    required
                    className="flex-1 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
                <Input 
                    type="number" 
                    placeholder="Fiyat" 
                    value={variant.price} 
                    onChange={(e) => updateVariant(index, "price", e.target.value)}
                    required
                    className="w-24 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
                <Button type="button" variant="ghost" size="icon" aria-label="Porsiyonu sil" onClick={() => removeVariant(index)} className="text-red-500">
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        ))}
      </div>

      {/* --- RESİM --- */}
      <div className="grid gap-2">
        <Label className="dark:text-gray-200">Fotoğraf</Label>
        <div className="flex items-center gap-4">
            {imageUrl ? (
                <>
                    <div className="relative w-24 h-24 rounded-md overflow-hidden border border-gray-200 dark:border-gray-700">
                        <Image src={imageUrl} alt="Ürün" fill className="object-cover" />
                    </div>
                    <Button type="button" variant="outline" onClick={() => setImageUrl("")}>
                        <X className="w-4 h-4 mr-1" /> Fotoğrafı kaldır
                    </Button>
                </>
            ) : (
                <UploadWidget uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET} onSuccess={handleUpload}>
                    {({ open }) => (
                        <Button type="button" variant="secondary" onClick={() => open()} className="dark:bg-gray-800 dark:text-white">
                          <Upload className="w-4 h-4 mr-2" /> Fotoğraf ekle
                        </Button>
                    )}
                </UploadWidget>
            )}
        </div>
      </div>

      {/* --- İÇERİK --- */}
      <div className="grid gap-2">
        <Label htmlFor="content" className="dark:text-gray-200">İçerik</Label>
        <p className="text-xs text-gray-500 dark:text-gray-400">İçinde ne varsa virgülle ayırıp yazın.</p>
        {/* Onaylanmayan eski açıklama olduğu gibi kalır; içerik silinirse menüde geri görünmemesi için o da silinir */}
        <input type="hidden" name="ingredients" value={contentConfirmed ? content : ""} />
        <input
          type="hidden"
          name="description"
          value={contentConfirmed && !content.trim() ? "" : product?.description || ""}
        />
        {!contentConfirmed && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
            <span>Bu, eski açıklama yazınız. Tüm malzemeler yazıyorsa onaylayın, yazmıyorsa düzeltin.</span>
            <Button type="button" size="sm" variant="outline" onClick={() => setContentConfirmed(true)}>
              Onayla
            </Button>
          </div>
        )}
        <Textarea
          id="content"
          rows={4}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setContentConfirmed(true);
          }}
          placeholder="Örn: Dana kıyma, soğan, buğday unu, tuz, karabiber"
          className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      {/* --- ALERJENLER --- */}
      <div className="grid gap-2 pt-2">
        <Label className="dark:text-gray-200">Alerjenler</Label>
        <p className="text-xs text-gray-500 dark:text-gray-400">Üründe hangileri varsa dokunup seçin. Hiçbiri yoksa seçmeyin.</p>
        {selectedAllergens.includes(LEGACY_SEA.id) && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
            <span>Bu üründe eski &quot;Deniz Ürünü&quot; seçimi var. Aşağıdan balık, kabuklu veya yumuşakça seçip eskisini kaldırın.</span>
            <Button type="button" size="sm" variant="outline" onClick={() => toggleAllergen(LEGACY_SEA.id)}>
              Kaldır
            </Button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {ALLERGENS.map((item) => (
            <OptionChip
              key={item.id}
              item={item}
              selected={selectedAllergens.includes(item.id)}
              onClick={() => toggleAllergen(item.id)}
            />
          ))}
        </div>
        <label className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={allergensConfirmed}
            onChange={(e) => setAllergensConfirmed(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-blue-600 shrink-0"
          />
          <span>
            Listeye baktım, seçtiklerim doğru.
            <span className="block text-xs text-gray-500 dark:text-gray-400">
              İşaretlemezseniz bu ürün, &quot;glutensiz&quot; arayan müşteriye gösterilmez.
            </span>
          </span>
        </label>
        <input type="hidden" name="allergens" value={JSON.stringify(selectedAllergens)} />
        <input type="hidden" name="allergensConfirmed" value={String(allergensConfirmed)} />
      </div>

      {/* --- ALKOL VE DOMUZ --- */}
      <div className="grid gap-2">
        <Label className="dark:text-gray-200">Alkol veya domuz ürünü</Label>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Sosunda az miktarda olsa bile seçin, menüde yazması zorunlu. Yoksa seçmeyin.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {NOTICES.map((item) => (
            <OptionChip
              key={item.id}
              item={item}
              selected={selectedTags.includes(item.id)}
              onClick={() => toggleTag(item.id)}
            />
          ))}
        </div>
      </div>

      {/* --- KALORİ --- */}
      <div className="grid gap-2">
        <Label htmlFor="calories" className="dark:text-gray-200">Kalori (kcal)</Label>
        <div className="flex gap-2">
          <Input
            id="calories"
            name="calories"
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="Örn: 450"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className="dark:bg-gray-900 dark:border-gray-700 dark:text-white"
          />
          {calorieSuggestion && calories === "" && (
            <button
              type="button"
              onClick={() => setCalories(calorieSuggestion.toString())}
              className="shrink-0 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-colors dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300"
            >
              {calorieSuggestion} yaz
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">Bilmiyorsanız boş bırakın, menüde görünmez.</p>
      </div>

      {/* --- İSTEĞE BAĞLI --- */}
      <details open={hasOptional} className="rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium dark:text-gray-200">
          Daha fazlası (zorunlu değil)
          <span className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">
            Yanında ne önerilsin, acı mı, vegan mı, menüde gizli mi
          </span>
        </summary>
        <div className="mt-2 grid gap-4">
      {/* --- YANINDA ÖNERİLECEKLER (cross-sell) --- */}
      <SuggestionPicker
        products={otherProducts}
        categories={categories}
        ownCategoryId={product?.categoryId}
        initialIds={product?.crossSellIds}
      />

      {/* --- ETİKETLER --- */}
      <div className="grid gap-2 pt-2">
        <Label className="dark:text-gray-200">Özelliği</Label>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_TAGS.map((item) => (
            <OptionChip
              key={item.id}
              item={item}
              selected={selectedTags.includes(item.id)}
              onClick={() => toggleTag(item.id)}
            />
          ))}
        </div>
        <input type="hidden" name="tags" value={JSON.stringify(selectedTags)} />
      </div>

      {/* --- ÜRÜN DURUMU --- */}
      <div className="grid gap-2">
        <Label className="dark:text-gray-200">Menüde görünsün mü?</Label>
        
        {/* State'i hidden input ile forma gömüyoruz */}
        <input type="hidden" name="isAvailable" value={isAvailable} />
        
        <Select 
            value={isAvailable} 
            onValueChange={setIsAvailable}
        >
          <SelectTrigger className="dark:bg-gray-900 dark:border-gray-700 dark:text-white">
            <SelectValue placeholder="Durum seçin" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-900 dark:border-gray-700">
            <SelectItem value="true" className="dark:text-white dark:focus:bg-gray-800">Evet, görünsün</SelectItem>
            <SelectItem value="false" className="dark:text-white dark:focus:bg-gray-800">Hayır, gizle</SelectItem>
          </SelectContent>
        </Select>
      </div>

        </div>
      </details>

      {/* Form uzun: kaydet düğmesi hep görünür */}
      <div className="sticky -bottom-6 -mx-6 -mb-10 border-t border-border bg-background px-6 py-4">
      <Button type="submit" disabled={isSubmitting} className="h-12 w-full bg-blue-600 text-base hover:bg-blue-700 text-white">
        {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
        {product ? "Kaydet" : "Ürünü ekle"}
      </Button>
      </div>
    </form>
  );
}