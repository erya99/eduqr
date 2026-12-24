import { describe, expect, it } from "vitest";
import { ALLERGENS, missingInfo, splitLabels } from "@/lib/allergens";

const kimlikler = (liste: { id: string }[]) => liste.map((x) => x.id);

describe("splitLabels", () => {
  it("yönetmelikteki 14 alerjenin hepsini tanır", () => {
    // Bu kimlikler veritabanında kayıtlı; biri değişirse eski ürünlerin alerjeni menüde kaybolur
    const kayitli = [
      "celery", "crustaceans", "dairy", "egg", "fish", "gluten", "lupin",
      "molluscs", "mustard", "nuts", "peanuts", "sesame", "soy", "sulphites",
    ];
    expect(kimlikler(ALLERGENS).sort()).toEqual(kayitli);
    expect(splitLabels({ allergens: kayitli }).allergens).toHaveLength(14);
  });

  it("alkol ve domuzu ayrı döndürür", () => {
    const sonuc = splitLabels({ allergens: ["gluten"], tags: ["vegan", "alcohol", "pork"] });
    expect(kimlikler(sonuc.allergens)).toEqual(["gluten"]);
    expect(kimlikler(sonuc.tags)).toEqual(["vegan"]);
    expect(kimlikler(sonuc.notices)).toEqual(["alcohol", "pork"]);
  });

  it("eski kayıtlarda alerjenlerin içinde duran acı ve veganı ayırır", () => {
    const sonuc = splitLabels({ allergens: ["dairy", "spicy", "vegan"] });
    expect(kimlikler(sonuc.allergens)).toEqual(["dairy"]);
    expect(kimlikler(sonuc.tags)).toEqual(["spicy", "vegan"]);
  });

  it("tanımadığı değeri atar, tekrarı siler", () => {
    expect(kimlikler(splitLabels({ allergens: ["egg", "egg", "uydurma"] }).allergens)).toEqual(["egg"]);
  });
});

describe("missingInfo", () => {
  it("eksik bilgileri sayar", () => {
    expect(missingInfo({})).toEqual(["içerik", "kalori", "alerjen"]);
  });

  it("0 kaloriyi eksik saymaz", () => {
    expect(missingInfo({ ingredients: "Su", calories: 0, allergensConfirmed: true })).toEqual([]);
  });
});
