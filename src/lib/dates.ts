// Sunucunun saat dilimi ne olursa olsun tarihler Türkiye saatiyle gösterilir
const TZ = "Europe/Istanbul";

export const formatDate = (d: Date) =>
  d.toLocaleDateString("tr-TR", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });

export const formatDateTime = (d: Date) =>
  d.toLocaleString("tr-TR", { timeZone: TZ, day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

// Türkiye'deki takvim günü, "YYYY-AA-GG"
export const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
