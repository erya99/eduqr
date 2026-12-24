import { randomInt } from "crypto";

export const COUPON_DAYS = 7;

// Bir cihaz aynı restoranda bu süre içinde bir kez çevirebilir
export const SPIN_COOLDOWN_SECONDS = 24 * 60 * 60;
export const spinCookie = (restaurantId: string) => `eduqr_spin_${restaurantId}`;

// Çerezi silen ya da betikle istek atanlara karşı: restoran başına son 24 saatteki en fazla kupon
export const DAILY_COUPON_LIMIT = 200;

// Karışan karakterler (0/O, 1/I/L) yok
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function randomCode(length = 6): string {
  return Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

// Ağırlığa göre rastgele seçim; 0 veya negatif ağırlıklar hiç çıkmaz
export function pickWeighted<T extends { percentage: number }>(items: T[]): T | null {
  const total = items.reduce((sum, i) => sum + Math.max(0, i.percentage), 0);
  if (total <= 0) return null;
  let roll = randomInt(total);
  for (const item of items) {
    roll -= Math.max(0, item.percentage);
    if (roll < 0) return item;
  }
  return null;
}
