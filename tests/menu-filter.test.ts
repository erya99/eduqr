import { describe, expect, it, test } from "vitest";
import { filterMenu } from "@/lib/menu-filter";
import { alkolluUrun, menu } from "./ornek-menu";

const adlar = (soru: string, urunler = menu) => filterMenu(soru, urunler).products.map((p) => p.name);

describe("doğru ürünleri bulur", () => {
  test.each<[string, string[]]>([
    ["glutensiz", ["Tavuklu Salata", "Mercimek Çorbası", "Latte", "Türk Kahvesi", "Ayran", "Limonata", "Adana Kebap"]],
    ["Glutensiz 100 TL altı", ["Mercimek Çorbası", "Latte", "Türk Kahvesi", "Ayran", "Limonata"]],
    ["sütsüz kahve", ["Türk Kahvesi"]],
    ["süt ve yumurta alerjim var kahve", ["Türk Kahvesi"]],
    ["içecek", ["Ayran", "Limonata"]],
    ["içecekler", ["Ayran", "Limonata"]],
    ["İÇECEK", ["Ayran", "Limonata"]],
    ["tatlı ne var", ["Fıstıklı Baklava", "Ev Keki"]],
    ["tavuklu bir şey", ["Tavuklu Salata"]],
    ["pitza", ["Margarita Pizza"]],
    ["kahve", ["Latte", "Türk Kahvesi"]],
    ["soğuk içecek", ["Ayran", "Limonata"]],
    ["çorba var mı", ["Mercimek Çorbası"]],
    ["çorba yok mu", ["Mercimek Çorbası"]],
    ["100 liranın altında", ["Mercimek Çorbası", "Latte", "Türk Kahvesi", "Ayran", "Limonata", "Ev Keki"]],
    ["50-90 tl", ["Mercimek Çorbası", "Türk Kahvesi", "Limonata", "Ev Keki"]],
    ["200 tl üstü", ["Margarita Pizza", "Adana Kebap"]],
    ["en ucuz tatlı", ["Ev Keki", "Fıstıklı Baklava"]],
    ["en ucuz", ["Ayran", "Türk Kahvesi", "Limonata", "Ev Keki", "Mercimek Çorbası"]],
    ["et yemiyorum", ["Mercimek Çorbası"]],
    ["vejetaryen", ["Mercimek Çorbası"]],
    ["acısız çorba", ["Mercimek Çorbası"]],
    ["acılı", ["Adana Kebap"]],
    ["düşük kalorili", ["Tavuklu Salata", "Mercimek Çorbası"]],
    ["200 kalori altı", ["Mercimek Çorbası"]],
    ["fıstıklı", ["Fıstıklı Baklava"]],
    ["baklava", ["Fıstıklı Baklava"]],
  ])("%j", (soru, beklenen) => {
    expect(adlar(soru)).toEqual(beklenen);
  });
});

describe("aynı anlama gelen cümleler aynı sonucu verir", () => {
  test.each([
    ["gluten free", "glutensiz"],
    ["çölyak hastasıyım", "glutensiz"],
    ["çölyağım var", "glutensiz"],
    ["fıstık alerjim var", "fıstıksız"],
    ["fıstığa alerjim var", "fıstıksız"],
    ["süt alerjim var", "sütsüz"],
    ["sütlü yiyemiyorum", "sütsüz"],
    ["süt içermeyen", "sütsüz"],
    ["100 tl'ye kadar", "100 liranın altında"],
    ["100₺ altı", "100 liranın altında"],
    ["en fazla 100 lira", "100 liranın altında"],
    ["acı sevmiyorum", "acısız"],
    ["balık alerjim var", "balıksız"],
    ["glutenli", "glutensiz"],
  ])("%j = %j", (soru, esdeger) => {
    expect(adlar(esdeger).length).toBeGreaterThan(0);
    expect(adlar(soru)).toEqual(adlar(esdeger));
  });
});

describe("emin olamadığında ürün göstermez, personele yönlendirir", () => {
  test.each([
    "çilek alerjim var",
    "süt ve çilek alerjim var",
    "alerjim var",
    "şekersiz kahve",
    "domates yemiyorum",
    "acı olmayan kebap",
    "glutansız",
    "gluten içermeyen tatlı",
  ])("%j", (soru) => {
    const sonuc = filterMenu(soru, menu);
    expect(sonuc.products).toEqual([]);
    expect(sonuc.message).toContain("personele sorun");
  });
});

describe("bulamayınca kategorileri gösterir", () => {
  test.each([
    "1.000 tl üstü",
    "ne önerirsin",
    "merhaba",
    "çocuk için ne var",
    "vegan 50 tl altı",
    "asdfgh",
    "",
    "kahvaltı",
  ])("%j", (soru) => {
    const sonuc = filterMenu(soru, menu);
    expect(sonuc.products).toEqual([]);
    expect(sonuc.showCategories).toBe(true);
  });
});

describe("alkol ve domuz", () => {
  const urunler = [...menu, alkolluUrun];

  test.each(["alkollü", "alkollü bir şey var mı"])("%j işaretli ürünü bulur", (soru) => {
    expect(adlar(soru, urunler)).toEqual([alkolluUrun.name]);
  });

  // İşaret yoksa "yok" anlamına gelmez, işletme henüz işaretlememiş olabilir
  test.each([
    "alkolsüz",
    "alkolsüz içecek",
    "alkol kullanmıyorum",
    "alkol istemiyorum",
    "domuz eti var mı",
    "domuz yemiyorum",
    "helal mi",
  ])("%j personele yönlendirir", (soru) => {
    const sonuc = filterMenu(soru, urunler);
    expect(sonuc.products).toEqual([]);
    expect(sonuc.message).toContain("personele sorun");
  });
});

// En önemli kural: cümleye ne eklenirse eklensin, o alerjeni içeren
// ya da alerjen bilgisi onaylanmamış ürün gösterilmez.
describe("alerjen güvenliği", () => {
  const cumleler: Record<string, string[]> = {
    gluten: ["glutensiz", "gluten alerjim var", "gluten içermeyen", "çölyağım var", "gluten yiyemiyorum"],
    dairy: ["sütsüz", "süt alerjim var", "laktozsuz", "laktoz intoleransım var", "peynir yiyemem", "süte alerjim var"],
    nuts: ["fıstıksız", "fıstık alerjim var", "fındık olmasın", "cevize alerjim var", "kuruyemiş alerjisi"],
  };
  const ekler = [
    "", "100 tl altı", "en ucuz", "tatlı", "kahve", "içecek", "pizza", "latte", "vegan", "baklava",
    "bir şey öner", "var mı", "300 kalori altı", "50-300 tl", "margarita", "ev keki", "acılı", "en pahalı",
  ];

  for (const [alerjen, liste] of Object.entries(cumleler)) {
    it(`${alerjen} içeren ürün göstermez`, () => {
      const hatalar: string[] = [];
      for (const cumle of liste) {
        for (const ek of ekler) {
          for (const soru of [`${cumle} ${ek}`, `${ek} ${cumle}`, `${ek}, ${cumle}`]) {
            for (const p of filterMenu(soru, menu).products) {
              if (p.allergens?.includes(alerjen) || !p.allergensConfirmed) hatalar.push(`${soru} → ${p.name}`);
            }
          }
        }
      }
      expect(hatalar).toEqual([]);
    });
  }

  // Yönetmelikteki 14 alerjenin her biri aramada tanınmalı
  test.each([
    ["gluten", "glutensiz"],
    ["dairy", "süt alerjim var"],
    ["egg", "yumurta alerjim var"],
    ["nuts", "ceviz alerjim var"],
    ["peanuts", "yer fıstığı alerjim var"],
    ["sesame", "susam alerjim var"],
    ["fish", "balık alerjim var"],
    ["crustaceans", "karides alerjim var"],
    ["molluscs", "midye alerjim var"],
    ["soy", "soya alerjim var"],
    ["mustard", "hardal alerjim var"],
    ["celery", "kereviz alerjim var"],
    ["sulphites", "sülfit alerjim var"],
    ["lupin", "acı bakla alerjim var"],
  ])("%s: %j", (alerjen, soru) => {
    const iceren = { ...menu[4], id: "x", name: "İçeren", allergens: [alerjen] };
    const icermeyen = { ...menu[4], id: "y", name: "İçermeyen" };
    expect(adlar(soru, [iceren, icermeyen])).toEqual(["İçermeyen"]);
  });
});
