// Abonelik planları: fiyat (KDV dahil, TL) ve süre tek yerden yönetilir.
export const PLANS = {
  monthly: { price: 300, basketName: "1 Aylık EduQR Aboneliği" },
  yearly: { price: 3000, basketName: "1 Yıllık EduQR Kampanyalı Abonelik" },
} as const;

export type PlanType = keyof typeof PLANS;

// Ödeme kaydındaki tutardan planı bulur (tutarı sunucu yazdığı için güvenilirdir)
export function planFromAmount(amount: number): PlanType | null {
  if (amount === PLANS.yearly.price) return "yearly";
  if (amount === PLANS.monthly.price) return "monthly";
  return null;
}

// Süre bitmemişse üstüne ekler, bitmişse bugünden başlatır.
export function extendSubscription(currentEnd: Date | null, plan: PlanType, now = new Date()) {
  const end = new Date(currentEnd && currentEnd > now ? currentEnd : now);
  if (plan === "yearly") end.setFullYear(end.getFullYear() + 1);
  else end.setDate(end.getDate() + 30);
  return end;
}
