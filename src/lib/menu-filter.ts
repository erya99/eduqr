import { splitLabels } from "@/lib/allergens";

// Menüdeki arama. Yapay zekâ kullanmaz: cümledeki istekleri (alerjen, fiyat, kalori, kelime)
// ayırır ve HEPSİNİ birlikte uygular. Emin olmadığı alerjen sorusunda ürün göstermez.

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
  variants?: { name: string; price: number }[];
  crossSellIds?: string[];
}

export interface FilterResult {
  products: FilterableProduct[];
  message: string;
  /** Sonuç yoksa ekranda kategori düğmeleri gösterilir */
  showCategories?: boolean;
}

const SEAFOOD = ["fish", "crustaceans", "molluscs", "sea"];

/** Kelimenin sade hâli: küçük harf, Türkçe harfler sadeleşmiş */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`]/g, " ")
    .trim();
}

// Kök + izin verilen ekler. "sütlaç" süt, "balıkesir" balık sayılmasın diye ekler sınırlı.
const SUFFIX = "(?:a|e|i|u|im|ya|ye|yi|yu|den|dan|ten|tan|li|lu|in|un|ler|lar|leri|lari|lere|lara|lerden|lardan)?";
const ALLERGEN_WORDS: { stem: string; ids: string[]; label: string; alwaysFree?: boolean }[] = [
  { stem: "yer ?fisti[kg]", ids: ["peanuts"], label: "yer fıstıksız" },
  { stem: "aci ?bakla|lupin", ids: ["lupin"], label: "lupinsiz" },
  { stem: "deniz ?urun(?:u|leri)?|deniz ?mahsul(?:u|leri)?", ids: SEAFOOD, label: "deniz ürünsüz" },
  { stem: "gluten|colya[kg]|bugday", ids: ["gluten"], label: "glutensiz", alwaysFree: true },
  { stem: "laktoz", ids: ["dairy"], label: "laktozsuz", alwaysFree: true },
  { stem: "sut|peynir|yogur[td]|tereyag", ids: ["dairy"], label: "sütsüz" },
  { stem: "yumurta", ids: ["egg"], label: "yumurtasız" },
  { stem: "(?:antep ?)?fisti[kg]", ids: ["peanuts", "nuts"], label: "fıstıksız" },
  { stem: "findi[kg]|ceviz|badem|kaju", ids: ["nuts"], label: "kuruyemişsiz" },
  { stem: "kuru ?yemis", ids: ["nuts", "peanuts"], label: "kuruyemişsiz" },
  { stem: "susam", ids: ["sesame"], label: "susamsız" },
  { stem: "soya", ids: ["soy"], label: "soyasız" },
  { stem: "hardal", ids: ["mustard"], label: "hardalsız" },
  { stem: "kereviz", ids: ["celery"], label: "kerevizsiz" },
  { stem: "sulfit", ids: ["sulphites"], label: "sülfitsiz" },
  { stem: "bali[kg]", ids: ["fish", "sea"], label: "balıksız" },
  { stem: "karides|yengec|istakoz", ids: ["crustaceans", "sea"], label: "kabuklu deniz ürünsüz" },
  { stem: "midye|kalamar|ahtapot", ids: ["molluscs", "sea"], label: "yumuşakçasız" },
];

const ALLERGY = /\b(?:al+er[jg]\w*|hassasiyet\w*|intolerans\w*|duyarli\w*|dokunuyor|dokunur|colya[kg]\w*)\b/;
const NEGATION = /\b(?:icermeyen\w*|icermez|icermesin|icermiyor|olmayan\w*|olmasin|olmadan|haric|free|degil|(?!bulam)\w+m[iu]yor\w*|yiyemem|yemem|icmem|icemem|istemem|sevmem|kullanmam|yok)\b/;

const STOP_WORDS = new Set(
  ("var mi mu yok ne neler nedir nasil bir bi sey seyler seyi istiyorum isterim istiyoruz ve veya ya ile olan icin bana bize lazim " +
    "goster gosterir misin misiniz oner onerir onerirsin onerirsiniz onerin oneri tavsiye menu menude menudeki urun urunu urunler urunleri " +
    "yiyecek yemek secenek secenekler secenekleri hangi hangisi hangileri acaba lutfen merhaba selam hey sizde sizin bizim bugun ama da de " +
    "en olsun alabilir miyim miyiz karsi benim bende varsa icinde icinden icerik iceren alerjen sadece baska tl lira arasi arasinda arada " +
    "kadar fiyat fiyatli fiyati olarak gibi cok az daha seye bakiyorum ariyorum yiyebilirim yiyebilecegim icebilirim alerjisi olanlar hastasi hastasiyim hastayim").split(" "),
);

const isFree = (p: FilterableProduct, ids: string[]) => {
  const own = splitLabels({ allergens: p.allergens ?? [], tags: p.tags ?? [] }).allergens.map((l) => l.id);
  // Bilgisi onaylanmamış ürün "içermiyor" sayılmaz
  return p.allergensConfirmed === true && !ids.some((id) => own.includes(id));
};
const hasTag = (p: FilterableProduct, id: string) => {
  const own = splitLabels({ allergens: p.allergens ?? [], tags: p.tags ?? [] });
  return [...own.tags, ...own.notices].some((l) => l.id === id);
};

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const wordsOf = (text: string) => normalize(text).split(/[^a-z0-9]+/).filter(Boolean);

function sameWord(token: string, word: string): boolean {
  if (token.length < 3) return token === word;
  if (word.startsWith(token)) return true;
  if (word.length >= 4 && token.startsWith(word)) return true;
  let common = 0;
  while (common < token.length && token[common] === word[common]) common++;
  return common >= 5 && token.length - common <= 3 && word.length - common <= 3;
}

const looksLike = (token: string, word: string) =>
  token.length >= 5 && token[0] === word[0] && distance(token, word) <= (token.length >= 8 ? 2 : 1);

/** Kelimelere en çok uyan ürünler; ad ve kategori eşleşmesi içerikten önce gelir */
function searchText(tokens: string[], products: FilterableProduct[], categoryOnly: boolean) {
  const rows = products.map((p) => ({
    p,
    main: wordsOf(categoryOnly ? p.categoryName ?? "" : `${p.name} ${p.categoryName ?? ""}`),
    extra: categoryOnly ? [] : wordsOf(p.ingredients || p.description || ""),
  }));
  const found = new Set<string>();
  const scores = rows.map(() => 0);
  for (const token of tokens) {
    for (const same of [sameWord, looksLike]) {
      let hit = false;
      rows.forEach((row, i) => {
        if (row.main.some((w) => same(token, w))) scores[i] += 1.1;
        else if (row.extra.some((w) => same(token, w))) scores[i] += 1;
        else return;
        hit = true;
      });
      if (hit) {
        found.add(token);
        break; // yazım hatası denemesi yalnız doğrudan eşleşme yoksa
      }
    }
  }
  const best = Math.floor(Math.max(0, ...scores));
  const matches = rows
    .map((row, i) => ({ p: row.p, score: scores[i] }))
    .filter((r) => best > 0 && Math.floor(r.score) === best)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
  return { matches, missing: tokens.filter((t) => !found.has(t)) };
}

const ASK_STAFF =
  "Bunu menüdeki bilgilere bakarak kesin söyleyemem. Lütfen personele sorun, size yardımcı olurlar.";

export function filterMenu(query: string, products: FilterableProduct[]): FilterResult {
  let q = ` ${normalize(query).replace(/₺/g, " tl ").replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2").replace(/[^a-z0-9.,\-–]+/g, " ")} `;
  const labels: string[] = [];
  const tests: ((p: FilterableProduct) => boolean)[] = [];
  const cut = (re: RegExp) => {
    const m = q.match(re);
    if (m) q = q.replace(re, " ");
    return m;
  };

  // --- Kalori (fiyattan önce: "300 kalori altı" fiyat sanılmasın) ---
  const kcal = cut(/\b(\d+)\s*(?:kalori|kcal)\w*(?:\s*(?:nin|dan|den))?(?:\s*(?:alti\w*|az|dusuk|kadar))?/);
  const lowKcal = cut(/\b(?:dusuk|az)\s+kalori\w*|\bhafif\b|\bdiyet\w*/);
  if (kcal || lowKcal) {
    const limit = kcal ? Number(kcal[1]) : 300;
    tests.push((p) => p.calories != null && p.calories <= limit);
    labels.push(`en fazla ${limit} kcal`);
  }

  // --- Fiyat ---
  const unit = "(?:\\s*(?:tl|lira)\\w*)";
  const glue = "(?:\\s*(?:nin|nun|in|un|den|dan|ye|ya|e|a))?";
  const between = cut(new RegExp(`\\b(\\d+)${unit}?\\s*(?:-|–|ile|ila)\\s*(\\d+)${unit}?`));
  const over = !between && cut(new RegExp(`\\b(\\d+)${unit}?${glue}\\s*(?:ust\\w*|uzer\\w*|fazla|pahali)\\b`));
  const under =
    !between && !over &&
    (cut(new RegExp(`\\b(?:en fazla|en cok|maksimum|max)\\s*(\\d+)${unit}?`)) ||
      cut(new RegExp(`\\b(\\d+)${unit}?${glue}\\s*(?:alt\\w*|ucuz|kadar|gecmesin|gecmeyen)\\b`)) ||
      cut(new RegExp(`\\b(\\d+)${unit}`)));
  if (between) {
    const [min, max] = [Number(between[1]), Number(between[2])].sort((a, b) => a - b);
    tests.push((p) => p.price >= min && p.price <= max);
    labels.push(`${min}₺ – ${max}₺`);
  } else if (over) {
    tests.push((p) => p.price >= Number(over[1]));
    labels.push(`en az ${over[1]}₺`);
  } else if (under) {
    tests.push((p) => p.price <= Number(under[1]));
    labels.push(`en fazla ${under[1]}₺`);
  }
  const expensive = cut(/\ben (?:pahali|luks)\w*/);
  const cheap = !expensive && cut(/\b(?:en )?(?:ucuz\w*|ekonomik|uygun fiyat\w*)/);

  // --- Alerjenler ---
  const allergy = ALLERGY.test(q);
  // "çorba yok mu?" bir soru, "içinde süt yok" ise istek
  const denies = NEGATION.test(q.replace(/\byok (?:mu|mi)\b/g, " "));
  let allergenAsked = false;
  for (const { stem, ids, label, alwaysFree } of ALLERGEN_WORDS) {
    const without = cut(new RegExp(`\\b(?:${stem})(?:siz|suz)\\w*`));
    const mentioned = !without && (allergy || denies || alwaysFree) && cut(new RegExp(`\\b(?:${stem})${SUFFIX}\\b`));
    if (!without && !mentioned) continue;
    allergenAsked = true;
    tests.push((p) => isFree(p, ids));
    if (!labels.includes(label)) labels.push(label);
  }

  // --- Vegan, et yemeyen, acı ---
  const vegan = cut(/\b(?:vegan|vejetaryen|vejeteryan)\w*|\betsiz\w*/) || (denies && !allergy && cut(/\bet(?:i|li)?\b/));
  if (vegan) {
    tests.push((p) => hasTag(p, "vegan"));
    labels.push("vegan");
  }
  const mild = cut(/\bacisiz\w*/) || (denies && !allergy && cut(/\baci(?:li)?\b/));
  const hot = !mild && cut(/\baci(?:li)?\b/);
  if (mild) {
    tests.push((p) => !hasTag(p, "spicy"));
    labels.push("acı işareti olmayan");
  } else if (hot) {
    tests.push((p) => hasTag(p, "spicy"));
    labels.push("acılı");
  }

  // --- Alkol, domuz ---
  // İşaret yoksa "yok" anlamına gelmez, işletme henüz işaretlememiş olabilir: bu durumda personele sorulur.
  if (/\b(?:alkolsuz|domuzsuz|helal)\w*/.test(q)) return { products: [], message: ASK_STAFF };
  if (!allergy && !denies) {
    for (const [re, id, label] of [
      [/\balkol(?:lu|u)?\b/, "alcohol", "alkol içeren"],
      [/\bdomuz(?:lu|u)?(?: (?:eti|urunu|etli))?\b/, "pork", "domuz ürünü içeren"],
    ] as const) {
      if (!cut(re)) continue;
      if (!products.some((p) => hasTag(p, id))) return { products: [], message: ASK_STAFF };
      tests.push((p) => hasTag(p, id));
      labels.push(label);
    }
  }

  // --- Kalan kelimeler ---
  const restricted = allergy || denies;
  const tokens = q
    .replace(new RegExp(ALLERGY.source, "g"), " ")
    .replace(new RegExp(NEGATION.source, "g"), " ")
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP_WORDS.has(t));

  let result = products.filter((p) => tests.every((test) => test(p)));

  // Tanımadığımız "...sız" isteği (şekersiz, alkolsüz): adında geçmiyorsa tahmin etme
  const unknownWithout = tokens.some(
    (t) => /.{3}(?:siz|suz)$/.test(t) && !products.some((p) => wordsOf(p.name).includes(t)),
  );
  if (unknownWithout || (allergy && !allergenAsked)) return { products: [], message: ASK_STAFF };

  if (tokens.length > 0) {
    // Alerji ya da "istemiyorum" cümlesinde kalan kelime ancak kategori adı olabilir;
    // "çilek alerjim var" diyene çilekli ürün gösterilmez.
    const all = searchText(tokens, products, restricted);
    if (restricted && all.missing.length > 0) return { products: [], message: ASK_STAFF };
    if (all.matches.length === 0 && tests.length === 0) {
      return { products: [], message: "Bunu menüde bulamadım. Şuradan seçebilirsiniz:", showCategories: true };
    }
    if (all.matches.length > 0) {
      result = searchText(tokens, result, restricted).matches;
    }
  } else if (tests.length === 0 && !cheap && !expensive) {
    return { products: [], message: "Ne yemek ya da içmek istersiniz? Şuradan seçebilirsiniz:", showCategories: true };
  }

  if (cheap || expensive) {
    result = [...result].sort((a, b) => (cheap ? a.price - b.price : b.price - a.price)).slice(0, 5);
    labels.push(cheap ? "en uygun fiyatlılar" : "en pahalılar");
  }

  const what = labels.length > 0 ? labels.join(", ") : `"${query.trim()}"`;
  if (result.length === 0) {
    return {
      products: [],
      message: allergenAsked
        ? `Alerjen bilgisi onaylanmış uygun ürün bulamadım (${what}). Lütfen personele sorun.`
        : `Uygun ürün bulamadım (${what}). Şuradan seçebilirsiniz:`,
      showCategories: !allergenAsked,
    };
  }
  return {
    products: result,
    message: allergenAsked
      ? `İşletmenin bildirdiği bilgilere göre ${result.length} ürün (${what}). Alerjiniz varsa lütfen personele de sorun:`
      : `${result.length} ürün buldum (${what}):`,
  };
}
