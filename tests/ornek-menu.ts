import type { FilterableProduct } from "@/lib/menu-filter";

const urun = (
  name: string,
  price: number,
  categoryName: string,
  diger: Partial<FilterableProduct> = {},
): FilterableProduct => ({
  id: name,
  name,
  price,
  categoryName,
  tags: [],
  allergens: [],
  allergensConfirmed: true,
  ...diger,
});

export const menu: FilterableProduct[] = [
  urun("Margarita Pizza", 220, "Pizzalar", { ingredients: "Un, domates, mozzarella", allergens: ["gluten", "dairy"], calories: 800 }),
  urun("Tavuklu Salata", 180, "Salatalar", { ingredients: "Marul, tavuk, domates", calories: 250 }),
  urun("Mercimek Çorbası", 90, "Çorbalar", { ingredients: "Mercimek, soğan", tags: ["vegan"], calories: 180 }),
  urun("Latte", 95, "Sıcak Kahveler", { ingredients: "Espresso, süt", allergens: ["dairy"] }),
  urun("Türk Kahvesi", 60, "Sıcak Kahveler", { ingredients: "Kahve" }),
  urun("Ayran", 35, "İçecekler", { allergens: ["dairy"] }),
  urun("Limonata", 70, "İçecekler", { ingredients: "Limon, şeker" }),
  urun("Fıstıklı Baklava", 150, "Tatlılar", { ingredients: "Un, antep fıstığı", allergens: ["gluten", "nuts"] }),
  urun("Adana Kebap", 320, "Izgaralar", { ingredients: "Kuzu eti, biber", tags: ["spicy"] }),
  // Alerjen bilgisi onaylanmamış: hiçbir "...sız" aramasında çıkmamalı
  urun("Ev Keki", 80, "Tatlılar", { allergensConfirmed: false }),
];

export const alkolluUrun = urun("Şaraplı Dana", 500, "Izgaralar", { tags: ["alcohol"] });
