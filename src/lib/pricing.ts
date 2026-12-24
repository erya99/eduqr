// Toplu fiyat kuralı. Önizleme (tarayıcı) ve kayıt (sunucu) aynı hesabı kullanır.

export type PriceRule = {
  type: "percent" | "amount";
  value: number;
  roundTo: 0 | 1 | 5; // ₺; 0 = kuruşa kadar
};

export type PriceLine = {
  productId: string;
  productName: string;
  variantId: string | null;
  variantName: string | null;
  oldPrice: number;
  newPrice: number;
};

type PricedProduct = {
  id: string;
  name: string;
  price: number;
  variants: { id: string; name: string; price: number }[];
};

export function isValidRule(rule: PriceRule): boolean {
  if (!Number.isFinite(rule.value) || rule.value <= 0) return false;
  if (rule.type !== "percent" && rule.type !== "amount") return false;
  if (![0, 1, 5].includes(rule.roundTo)) return false;
  return rule.value <= (rule.type === "percent" ? 500 : 100_000);
}

// Kayan nokta hatasını önlemek için kuruş üzerinden hesaplar
export function raisePrice(price: number, rule: PriceRule): number {
  const base = Math.round(price * 100);
  const raised = rule.type === "percent"
    ? Math.round((base * (100 + rule.value)) / 100)
    : base + Math.round(rule.value * 100);
  if (rule.roundTo === 0) return raised / 100;
  // Yukarı yuvarlanır; zam hiçbir zaman fiyatı düşürmez
  const step = rule.roundTo * 100;
  return (Math.ceil(raised / step) * step) / 100;
}

// Ürünlerin ana fiyatı ve tüm porsiyonları için eski/yeni fiyat satırları
export function priceLines(products: PricedProduct[], rule: PriceRule): PriceLine[] {
  return products.flatMap((p) => {
    const line = (variantId: string | null, variantName: string | null, oldPrice: number): PriceLine => ({
      productId: p.id,
      productName: p.name,
      variantId,
      variantName,
      oldPrice,
      newPrice: raisePrice(oldPrice, rule),
    });
    return [line(null, null, p.price), ...p.variants.map((v) => line(v.id, v.name, v.price))];
  });
}

export function ruleLabel(rule: PriceRule): string {
  const value = rule.value.toLocaleString("tr-TR");
  return rule.type === "percent" ? `%${value} zam` : `${value} ₺ zam`;
}
