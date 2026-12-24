// Yasal metinlerde kullanılan şirket (veri sorumlusu / hizmet sağlayıcı) bilgileri.
// Kaynak: vergi levhası. Boş bırakılan alanlar sitede gösterilmez.

export const COMPANY = {
  brand: "EduQR",
  legalName: "Esra Nil Doğan EduXperts Eğitim Teknoloji Danışmanlık Ticaret Limited Şirketi",
  address: "Girne Mah. 2177 Sk. Şirin Apt. No: 9 İç Kapı No: 3, Efeler / Aydın",
  taxOffice: "Efeler",
  taxNumber: "3801369053",
  mersis: "", // MERSİS numarası öğrenilince eklenecek (ETK m.3)
  kep: "", // KEP adresi varsa eklenecek
  email: "eduxpertsqr@gmail.com",
  phone: "+90 555 021 05 03",
  website: "https://eduqr.tr",
  court: "Aydın",
};

// Ücretsiz deneme süresi (gün). Sitedeki kampanya metinleri bu süreye göre yazılmıştır.
export const TRIAL_DAYS = 30;

// Metinler değiştiğinde bu iki değeri güncelleyin.
export const LEGAL_VERSION = "2026-10-29";
export const LEGAL_UPDATED = "29 Ekim 2026";

export const LEGAL_LINKS = [
  { href: "/legal/kvkk", label: "KVKK Aydınlatma Metni" },
  { href: "/legal/privacy", label: "Gizlilik Politikası" },
  { href: "/legal/cookies", label: "Çerez Politikası" },
  { href: "/legal/terms", label: "Kullanım Koşulları" },
  { href: "/legal/distance-sales", label: "Mesafeli Hizmet Sözleşmesi" },
  { href: "/legal/refund", label: "İptal ve İade Koşulları" },
  { href: "/legal/menu-privacy", label: "Menü Ziyaretçileri Aydınlatma Metni" },
];
