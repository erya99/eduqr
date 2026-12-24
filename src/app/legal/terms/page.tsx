import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/legal";
import { CompanyBox, DocTitle, H2, P, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Kullanım Koşulları ve Üyelik Sözleşmesi | EduQR",
  description: "EduQR platformu kullanım koşulları ve üyelik sözleşmesi.",
};

const a = "text-blue-600 underline";

export default function TermsPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>Kullanım Koşulları ve Üyelik Sözleşmesi</DocTitle>

      <H2>1. Taraflar</H2>
      <P>
        Bu sözleşme (&quot;Sözleşme&quot;), aşağıda bilgileri yer alan {COMPANY.brand} (&quot;Hizmet Sağlayıcı&quot;)
        ile platforma üye olan gerçek veya tüzel kişi (&quot;Üye&quot;) arasında, Üye&apos;nin kayıt sırasında
        Sözleşme&apos;yi elektronik ortamda onaylamasıyla kurulur.
      </P>
      <CompanyBox />

      <H2>2. Konu ve Hizmetin Tanımı</H2>
      <P>
        {COMPANY.brand}; restoran, kafe ve benzeri işletmelerin dijital menü oluşturmasını, QR kod üretmesini, menü
        içeriklerini (fiyat, içerik, kalori, alerjen bilgisi vb.) yönetmesini, müşteri değerlendirmesi almasını ve
        ilgili ek modülleri kullanmasını sağlayan bir yazılım hizmetidir (SaaS). Sözleşme, hizmetin kullanım şartlarını
        ve tarafların hak ve yükümlülüklerini düzenler.
      </P>

      <H2>3. Üyelik</H2>
      <UL>
        <li>Üye olabilmek için 18 yaşını doldurmuş ve fiil ehliyetine sahip olmak gerekir. İşletme adına üye olan kişi, bu işletmeyi temsile yetkili olduğunu kabul eder.</li>
        <li>Üye, kayıt ve fatura bilgilerini doğru, eksiksiz ve güncel tutmakla yükümlüdür.</li>
        <li>Hesap ve şifre güvenliği Üye&apos;nin sorumluluğundadır. Yetkisiz kullanım fark edildiğinde derhal {COMPANY.email} adresine bildirilmelidir.</li>
        <li>Hizmet işletmelere yönelik olup, Üye hizmeti ticari veya mesleki faaliyeti kapsamında kullanır.</li>
      </UL>

      <H2>4. Üye&apos;nin Yükümlülükleri ve İçerik Sorumluluğu</H2>
      <UL>
        <li>Menüde yayınlanan tüm içerikler (ürün adı, fiyat, görsel, açıklama, kalori, alerjen ve içerik bilgileri) Üye tarafından girilir ve bunların doğruluğundan, güncelliğinden ve mevzuata uygunluğundan (Türk Gıda Kodeksi, Fiyat Etiketi Yönetmeliği, tüketici mevzuatı vb.) <strong>yalnızca Üye sorumludur</strong>. Platformun sunduğu kalori ve alerjen önerileri yardımcı niteliktedir; kontrol ve teyit yükümlülüğü Üye&apos;ye aittir.</li>
        <li>Üye; hukuka, genel ahlaka, üçüncü kişilerin fikri mülkiyet, kişilik ve marka haklarına aykırı içerik yükleyemez. Üye, yüklediği görsellerin kullanım hakkına sahip olduğunu kabul eder.</li>
        <li>Platformun güvenliğini tehdit eden, aşırı yük oluşturan, tersine mühendislik veya otomatik veri çekme faaliyetleri yasaktır.</li>
        <li>Üye, platformu kullanarak menü ziyaretçilerinden topladığı kişisel veriler bakımından veri sorumlusu olduğunu ve KVKK kapsamındaki yükümlülüklerini kendisinin yerine getireceğini kabul eder.</li>
      </UL>

      <H2>5. Yer Sağlayıcılık ve İçerik Kaldırma</H2>
      <P>
        {COMPANY.brand}, Üye tarafından oluşturulan menü sayfaları bakımından 5651 sayılı Kanun kapsamında yer sağlayıcı
        sıfatına sahiptir ve içerikleri önceden kontrol etmekle yükümlü değildir. Hukuka aykırı içerikten haberdar
        edildiğinde veya yetkili makamlarca talep edildiğinde ilgili içeriği yayından kaldırabilir. Hukuka aykırı içerik
        bildirimleri {COMPANY.email} adresine yapılabilir.
      </P>

      <H2>6. Kişisel Verilerin Korunması</H2>
      <P>
        Üye&apos;nin kişisel verileri{" "}
        <Link href="/legal/kvkk" className={a}>KVKK Aydınlatma Metni</Link> ve{" "}
        <Link href="/legal/privacy" className={a}>Gizlilik Politikası</Link> kapsamında işlenir. Üyelik ve giriş Üye&apos;nin
        Google hesabı ile yapılır; Üye, Google hesabının güvenliğinden kendisi sorumludur.
      </P>
      <P>
        <strong>Veri işleyen hükümleri:</strong> Menü ziyaretçilerinin değerlendirme ve iletişim bilgileri bakımından
        Üye veri sorumlusu, {COMPANY.brand} veri işleyendir. {COMPANY.brand} bu verileri yalnızca hizmetin sunulması
        amacıyla ve Üye&apos;nin talimatları doğrultusunda işler; başka amaçla kullanmaz; KVKK m.12 kapsamında gerekli
        teknik ve idari tedbirleri alır; çalışanlarına gizlilik yükümlülüğü yükler; bir veri ihlalini öğrendiğinde
        Üye&apos;ye gecikmeksizin bildirir; ilgili kişi başvurularında Üye&apos;ye makul destek sağlar ve Sözleşme sona
        erdiğinde verileri siler.
      </P>

      <H2>7. Ücretler ve Ödeme</H2>
      <P>
        Ücretli paketlerin kapsamı, fiyatı ve ödeme koşulları{" "}
        <Link href="/pricing" className={a}>Fiyatlandırma</Link> sayfasında ve{" "}
        <Link href="/legal/distance-sales" className={a}>Mesafeli Hizmet Sözleşmesi</Link>&apos;nde belirtilir. Abonelikler
        otomatik olarak yenilenmez; süre sonunda Üye dilerse yeni dönem için ödeme yapar. İptal ve iade esasları{" "}
        <Link href="/legal/refund" className={a}>İptal ve İade Koşulları</Link>&apos;nda düzenlenmiştir.
      </P>

      <H2>8. Fikri Mülkiyet</H2>
      <P>
        Platformun yazılımı, tasarımı, arayüzü ve {COMPANY.brand} markası Hizmet Sağlayıcı&apos;ya aittir. Üye&apos;ye
        Sözleşme süresince münhasır olmayan, devredilemez bir kullanım hakkı tanınır. Üye&apos;nin yüklediği içeriklerin
        mülkiyeti Üye&apos;de kalır; Üye, bu içeriklerin menüde yayınlanması için gerekli kullanım iznini Hizmet
        Sağlayıcı&apos;ya verir.
      </P>

      <H2>9. Hizmet Sürekliliği ve Sorumluluğun Sınırı</H2>
      <UL>
        <li>Hizmet Sağlayıcı, hizmetin kesintisiz sunulması için makul çabayı gösterir; ancak bakım, güncelleme, üçüncü taraf altyapı sağlayıcılarındaki arızalar veya mücbir sebeplerden doğan kesintilerden sorumlu tutulamaz.</li>
        <li>Hizmet Sağlayıcı&apos;nın kast veya ağır ihmali hariç olmak üzere, Sözleşme&apos;den doğan sorumluluğu, zararın doğduğu tarihten önceki son 12 ayda Üye&apos;nin ödediği toplam hizmet bedeli ile sınırlıdır. Dolaylı zararlar ve kâr kaybından sorumluluk kabul edilmez.</li>
        <li>Üye&apos;nin girdiği içeriklerin hatalı veya eksik olmasından kaynaklanan idari para cezaları ve üçüncü kişi taleplerinden Üye sorumludur.</li>
      </UL>

      <H2>10. Sözleşmenin Süresi ve Feshi</H2>
      <UL>
        <li>Sözleşme süresizdir. Üye dilediği zaman hesabını kapatarak Sözleşme&apos;yi sona erdirebilir.</li>
        <li>Hizmet Sağlayıcı, Sözleşme&apos;ye veya mevzuata aykırılık halinde, önceden bildirimde bulunarak veya aykırılığın ağırlığına göre derhal hesabı askıya alabilir ya da Sözleşme&apos;yi feshedebilir.</li>
        <li>Fesih halinde menü sayfaları yayından kaldırılır; kişisel veriler Aydınlatma Metni&apos;ndeki saklama sürelerine göre silinir veya anonim hale getirilir.</li>
      </UL>

      <H2>11. Değişiklikler</H2>
      <P>
        Hizmet Sağlayıcı bu koşulları güncelleyebilir. Üye aleyhine esaslı değişiklikler yürürlüğe girmeden en az 15
        gün önce e-posta veya panel üzerinden bildirilir. Üye, değişikliği kabul etmezse Sözleşme&apos;yi feshedebilir.
      </P>

      <H2>12. Bildirimler ve Delil Sözleşmesi</H2>
      <P>
        Taraflar arasındaki bildirimler, Üye&apos;nin kayıtlı e-posta adresi ve Hizmet Sağlayıcı&apos;nın{" "}
        {COMPANY.email} adresi üzerinden yapılır. Uyuşmazlıklarda Hizmet Sağlayıcı&apos;nın elektronik kayıtları ve
        sistem logları, HMK m.193 uyarınca kesin delil teşkil eder; karşı delil sunma hakkı saklıdır.
      </P>

      <H2>13. Uygulanacak Hukuk ve Yetkili Mahkeme</H2>
      <P>
        Sözleşme Türkiye Cumhuriyeti hukukuna tabidir. Uyuşmazlıklarda {COMPANY.court} Mahkemeleri ve İcra Daireleri
        yetkilidir. Üye&apos;nin tüketici sayılması halinde 6502 sayılı Tüketicinin Korunması Hakkında Kanun uyarınca
        tüketici hakem heyetleri ve tüketici mahkemelerine başvuru hakkı saklıdır.
      </P>
    </article>
  );
}
