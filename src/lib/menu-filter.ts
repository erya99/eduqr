import { splitLabels } from "@/lib/allergens";

export interface FilterableProduct {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  ingredients?: string | null;
  allergens?: string[];
  allergensConfirmed?: boolean;
  tags?: string[];
  calories?: number | null;
  categoryName?: string;
  priceLabel?: string | null;
}

export interface FilterResult {
  products: FilterableProduct[];
  message: string;
}

type LabelRule =
  | { kind: "without"; ids: string[] } // alerjeni içermeyenler: yalnızca onaylı ürünler
  | { kind: "with"; ids: string[] }
  | { kind: "withoutTag"; id: string };

const LABEL_KEYWORDS: Record<string, LabelRule> = {
  "glutensiz": { kind: "without", ids: ["gluten"] },
  "gluten yok": { kind: "without", ids: ["gluten"] },
  "gluten içermez": { kind: "without", ids: ["gluten"] },
  "sütsüz": { kind: "without", ids: ["dairy"] },
  "laktozsuz": { kind: "without", ids: ["dairy"] },
  "yumurtasız": { kind: "without", ids: ["egg"] },
  "yer fıstıksız": { kind: "without", ids: ["peanuts"] },
  "fıstıksız": { kind: "without", ids: ["peanuts", "nuts"] },
  "fındıksız": { kind: "without", ids: ["nuts"] },
  "kuruyemişsiz": { kind: "without", ids: ["nuts", "peanuts"] },
  "soyasız": { kind: "without", ids: ["soy"] },
  "susamsız": { kind: "without", ids: ["sesame"] },
  "hardalsız": { kind: "without", ids: ["mustard"] },
  "balıksız": { kind: "without", ids: ["fish", "sea"] },
  "deniz ürünsüz": { kind: "without", ids: ["fish", "crustaceans", "molluscs", "sea"] },
  "vegan": { kind: "with", ids: ["vegan"] },
  "vejetaryen": { kind: "with", ids: ["vegan"] },
  "acısız": { kind: "withoutTag", id: "spicy" },
  "acı değil": { kind: "withoutTag", id: "spicy" },
  "acı yok": { kind: "withoutTag", id: "spicy" },
  "acılı": { kind: "with", ids: ["spicy"] },
  "deniz ürünü": { kind: "with", ids: ["fish", "crustaceans", "molluscs", "sea"] },
  "balık": { kind: "with", ids: ["fish", "sea"] },
};

function matchesRule(p: FilterableProduct, rule: LabelRule): boolean {
  const { allergens, tags } = splitLabels(p);
  const ids = [...allergens, ...tags].map((l) => l.id);
  if (rule.kind === "with") return rule.ids.some((id) => ids.includes(id));
  if (rule.kind === "withoutTag") return !ids.includes(rule.id);
  // Bilgisi girilmemiş ürün "içermiyor" sayılmaz
  return p.allergensConfirmed === true && !rule.ids.some((id) => ids.includes(id));
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ıİ]/g, "i")
    .replace(/[ğĞ]/g, "g")
    .replace(/[üÜ]/g, "u")
    .replace(/[şŞ]/g, "s")
    .replace(/[öÖ]/g, "o")
    .replace(/[çÇ]/g, "c")
    .trim();
}

export function filterMenu(query: string, products: FilterableProduct[]): FilterResult {
  const q = normalize(query);

  // --- Fiyat aralığı ---
  const priceUnderMatch = q.match(/(\d+)\s*(tl|lira)?\s*(alt[iı]|alt|ucuz|den ucuz|'den ucuz)/);
  const priceOverMatch = q.match(/(\d+)\s*(tl|lira)?\s*(üst[uü]|üstü|fazla|üzer[i]?nde|pahal[iı])/);
  const priceBetweenMatch = q.match(/(\d+)\s*[-–]\s*(\d+)\s*(tl|lira)?/);

  if (priceBetweenMatch) {
    const min = parseInt(priceBetweenMatch[1]);
    const max = parseInt(priceBetweenMatch[2]);
    const filtered = products.filter((p) => p.price >= min && p.price <= max);
    return {
      products: filtered,
      message: filtered.length > 0
        ? `${min}₺ ile ${max}₺ arasında ${filtered.length} ürün buldum:`
        : `${min}₺ ile ${max}₺ arasında ürün bulunamadı.`,
    };
  }

  if (priceUnderMatch) {
    const limit = parseInt(priceUnderMatch[1]);
    const filtered = products.filter((p) => p.price <= limit);
    return {
      products: filtered,
      message: filtered.length > 0
        ? `${limit}₺ ve altında ${filtered.length} ürün var:`
        : `${limit}₺ altında ürün bulunamadı.`,
    };
  }

  if (priceOverMatch) {
    const limit = parseInt(priceOverMatch[1]);
    const filtered = products.filter((p) => p.price >= limit);
    return {
      products: filtered,
      message: filtered.length > 0
        ? `${limit}₺ ve üzerinde ${filtered.length} ürün var:`
        : `${limit}₺ üzerinde ürün bulunamadı.`,
    };
  }

  // --- En ucuz / en pahalı ---
  if (q.includes("en ucuz") || q.includes("en ekonomik") || q.includes("en az")) {
    const sorted = [...products].sort((a, b) => a.price - b.price).slice(0, 5);
    return { products: sorted, message: "En uygun fiyatlı ürünler:" };
  }

  if (q.includes("en pahali") || q.includes("en pahalı") || q.includes("en luks") || q.includes("en lüks")) {
    const sorted = [...products].sort((a, b) => b.price - a.price).slice(0, 5);
    return { products: sorted, message: "En pahalı ürünler:" };
  }

  // --- Kalori ---
  const calorieLowMatch = q.match(/(\d+)\s*(kalori|kcal)?\s*(alt[iı]|az|dusuk|düşük)/);
  if (calorieLowMatch || q.includes("dusuk kalori") || q.includes("düşük kalori") || q.includes("az kalori") || q.includes("hafif")) {
    const limit = calorieLowMatch ? parseInt(calorieLowMatch[1]) : 300;
    const filtered = products.filter((p) => p.calories != null && p.calories <= limit);
    return {
      products: filtered,
      message: filtered.length > 0
        ? `${limit} kcal altında ${filtered.length} ürün buldum:`
        : "Kalori bilgisi olan düşük kalorili ürün bulunamadı.",
    };
  }

  // --- Alerjen filtresi ---
  for (const [keyword, rule] of Object.entries(LABEL_KEYWORDS)) {
    if (q.includes(normalize(keyword))) {
      const filtered = products.filter((p) => matchesRule(p, rule));
      const label = `${keyword} ürünler`;
      if (rule.kind === "without") {
        return {
          products: filtered,
          message: filtered.length > 0
            ? `İşletmenin bildirdiği bilgilere göre ${filtered.length} ürün buldum. Alerjiniz varsa lütfen personele de danışın:`
            : `Alerjen bilgisi onaylanmış ${label} bulunamadı. Lütfen personele danışın.`,
        };
      }
      return {
        products: filtered,
        message: filtered.length > 0
          ? `${filtered.length} tane ${label} var:`
          : `${label} bulunamadı.`,
      };
    }
  }

  // --- İsim / açıklama arama ---
  const qNorm = normalize(q);
  const filtered = products.filter((p) => {
    const name = normalize(p.name);
    const desc = normalize(p.ingredients ? "" : p.description || "");
    const cat = normalize(p.categoryName || "");
    const ingredients = normalize(p.ingredients || "");
    return [name, desc, cat, ingredients].some((text) => text.includes(qNorm));
  });

  if (filtered.length > 0) {
    return {
      products: filtered,
      message: `"${query}" için ${filtered.length} sonuç buldum:`,
    };
  }

  return {
    products: [],
    message: "Aradığınızı bulamadım. Farklı bir kelimeyle deneyin — örneğin: \"glutensiz\", \"50 TL altı\", \"vegan\", \"tavuk\"",
  };
}
