// Alerjen ve etiket tanımları. Form, menü ve menü asistanı bu tek listeyi kullanır.

export interface AllergenInfo {
  id: string;
  label: string;
  icon: string;
  formLabel?: string;
  examples?: string;
}

// Türk Gıda Kodeksi'nde (Ek-1) bildirimi istenen 14 alerjen grubu; hiçbiri çıkarılamaz.
// Kafede sık geçenler üsttedir. formLabel ve examples yalnız işletmenin formunda görünür.
// Eski kayıtlarla uyum için gluten, dairy, egg ve nuts kimlikleri korunur.
export const ALLERGENS: AllergenInfo[] = [
  { id: "gluten", label: "Gluten", icon: "🌾", examples: "buğday, un, ekmek" },
  { id: "dairy", label: "Süt / Laktoz", icon: "🥛", formLabel: "Süt", examples: "peynir, yoğurt, tereyağı" },
  { id: "egg", label: "Yumurta", icon: "🥚", examples: "mayonez, kek" },
  { id: "nuts", label: "Sert Kabuklu Yemişler", icon: "🌰", formLabel: "Kuruyemiş", examples: "fındık, ceviz, badem, antep fıstığı" },
  { id: "sesame", label: "Susam", icon: "⚪", examples: "simit, tahin" },
  { id: "peanuts", label: "Yer Fıstığı", icon: "🥜", examples: "fıstık ezmesi" },
  { id: "fish", label: "Balık", icon: "🐟", examples: "hamsi, ton balığı" },
  { id: "crustaceans", label: "Kabuklu Deniz Ürünleri", icon: "🦐", formLabel: "Karides, yengeç, ıstakoz" },
  { id: "molluscs", label: "Yumuşakçalar", icon: "🦑", formLabel: "Midye, kalamar, ahtapot" },
  { id: "soy", label: "Soya", icon: "🫘", examples: "soya sosu, soya kıyması" },
  { id: "mustard", label: "Hardal", icon: "🟡", examples: "hardal sosu" },
  { id: "celery", label: "Kereviz", icon: "🥬", examples: "kökü ve yaprağı" },
  { id: "sulphites", label: "Sülfitler", icon: "🍷", formLabel: "Sülfit", examples: "şarap, kuru kayısı" },
  { id: "lupin", label: "Acı Bakla (Lupin)", icon: "🌼", formLabel: "Acı bakla", examples: "tirmis, lupin unu" },
];

export const PRODUCT_TAGS: AllergenInfo[] = [
  { id: "spicy", label: "Acı", icon: "🌶️" },
  { id: "vegan", label: "Vegan", icon: "🌱" },
];

// Alerjen değil ama üründe varsa yazılması zorunlu (Bakanlık kılavuzu, madde 41.5).
// Veritabanında "tags" içinde saklanır.
export const NOTICES: AllergenInfo[] = [
  { id: "alcohol", label: "Alkol içerir", icon: "🍷" },
  { id: "pork", label: "Domuz ürünü içerir", icon: "🐖" },
];

// Eski sürümdeki "Deniz Ürünü" balık, kabuklu ve yumuşakçayı ayırmıyordu.
// Hangisi olduğu bilinemediği için menüde gösterilmeye devam eder, formda yeniden seçtirilir.
export const LEGACY_SEA: AllergenInfo = { id: "sea", label: "Deniz Ürünü", icon: "🐟" };

const ALLERGEN_BY_ID = new Map([...ALLERGENS, LEGACY_SEA].map((a) => [a.id, a]));
const TAG_BY_ID = new Map(PRODUCT_TAGS.map((t) => [t.id, t]));
const NOTICE_BY_ID = new Map(NOTICES.map((n) => [n.id, n]));

type Labelled = { allergens?: string[] | null; tags?: string[] | null };

// "Acı" ve "Vegan" eski kayıtlarda allergens içinde duruyor; ikisini de okuyup ayırır.
export function splitLabels({ allergens, tags }: Labelled) {
  const all = [...(allergens ?? []), ...(tags ?? [])];
  const pick = (map: Map<string, AllergenInfo>) =>
    [...new Set(all)].flatMap((id) => map.get(id) ?? []);
  return { allergens: pick(ALLERGEN_BY_ID), tags: pick(TAG_BY_ID), notices: pick(NOTICE_BY_ID) };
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
