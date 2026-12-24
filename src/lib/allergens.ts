// Alerjen ve etiket tanımları. Form, menü ve menü asistanı bu tek listeyi kullanır.

export interface AllergenInfo {
  id: string;
  label: string;
  icon: string;
}

// Türk Gıda Kodeksi'nde bildirimi istenen 14 alerjen grubu.
// Eski kayıtlarla uyum için gluten, dairy, egg ve nuts kimlikleri korunur.
export const ALLERGENS: AllergenInfo[] = [
  { id: "gluten", label: "Gluten", icon: "🌾" },
  { id: "crustaceans", label: "Kabuklu Deniz Ürünleri", icon: "🦐" },
  { id: "egg", label: "Yumurta", icon: "🥚" },
  { id: "fish", label: "Balık", icon: "🐟" },
  { id: "peanuts", label: "Yer Fıstığı", icon: "🥜" },
  { id: "soy", label: "Soya", icon: "🫘" },
  { id: "dairy", label: "Süt / Laktoz", icon: "🥛" },
  { id: "nuts", label: "Sert Kabuklu Yemişler", icon: "🌰" },
  { id: "celery", label: "Kereviz", icon: "🥬" },
  { id: "mustard", label: "Hardal", icon: "🟡" },
  { id: "sesame", label: "Susam", icon: "⚪" },
  { id: "sulphites", label: "Sülfitler", icon: "🍷" },
  { id: "lupin", label: "Acı Bakla (Lupin)", icon: "🌼" },
  { id: "molluscs", label: "Yumuşakçalar", icon: "🦑" },
];

export const PRODUCT_TAGS: AllergenInfo[] = [
  { id: "spicy", label: "Acı", icon: "🌶️" },
  { id: "vegan", label: "Vegan", icon: "🌱" },
];

// Eski sürümdeki "Deniz Ürünü" balık, kabuklu ve yumuşakçayı ayırmıyordu.
// Hangisi olduğu bilinemediği için menüde gösterilmeye devam eder, formda yeniden seçtirilir.
export const LEGACY_SEA: AllergenInfo = { id: "sea", label: "Deniz Ürünü", icon: "🐟" };

const ALLERGEN_BY_ID = new Map([...ALLERGENS, LEGACY_SEA].map((a) => [a.id, a]));
const TAG_BY_ID = new Map(PRODUCT_TAGS.map((t) => [t.id, t]));

type Labelled = { allergens?: string[] | null; tags?: string[] | null };

// "Acı" ve "Vegan" eski kayıtlarda allergens içinde duruyor; ikisini de okuyup ayırır.
export function splitLabels({ allergens, tags }: Labelled) {
  const all = [...(allergens ?? []), ...(tags ?? [])];
  const pick = (map: Map<string, AllergenInfo>) =>
    [...new Set(all)].flatMap((id) => map.get(id) ?? []);
  return { allergens: pick(ALLERGEN_BY_ID), tags: pick(TAG_BY_ID) };
}

type Disclosable = {
  ingredients?: string | null;
  calories?: number | null;
  allergensConfirmed?: boolean | null;
};

// Üründe eksik kalan bildirim bilgileri (panelde uyarı ve filtre için)
export function missingInfo(p: Disclosable): string[] {
  const missing: string[] = [];
  if (!p.ingredients?.trim()) missing.push("içerik");
  if (p.calories == null) missing.push("kalori");
  if (!p.allergensConfirmed) missing.push("alerjen");
  return missing;
}
