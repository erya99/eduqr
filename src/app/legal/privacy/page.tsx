import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/legal";
import { DocTitle, H2, P, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Gizlilik Politikası | EduQR",
  description: "EduQR kişisel verilerin korunması ve bilgi güvenliği politikası.",
};

const a = "text-blue-600 underline";

export default function PrivacyPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>Gizlilik ve Kişisel Verilerin Korunması Politikası</DocTitle>

      <P>
        {COMPANY.brand} olarak kişisel verilerinizi 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;)
        ve ilgili mevzuata uygun şekilde işliyoruz. Bu politika, verilerinize nasıl yaklaştığımızı genel hatlarıyla
        açıklar. Hangi verilerin, hangi amaç ve hukuki sebeplerle işlendiğine, kimlere aktarıldığına ve
        haklarınıza ilişkin ayrıntılı bilgi{" "}
        <Link href="/legal/kvkk" className={a}>KVKK Aydınlatma Metni</Link>&apos;nde yer almaktadır.
      </P>

      <H2>1. Temel İlkelerimiz</H2>
      <P>KVKK m.4 uyarınca kişisel verileri:</P>
      <UL>
        <li>Hukuka ve dürüstlük kurallarına uygun,</li>
        <li>Doğru ve gerektiğinde güncel,</li>
        <li>Belirli, açık ve meşru amaçlar için,</li>
        <li>İşlendikleri amaçla bağlantılı, sınırlı ve ölçülü,</li>
        <li>Mevzuatta öngörülen veya amacın gerektirdiği süre kadar saklanarak</li>
      </UL>
      <P>işleriz. Kişisel verilerinizi satmayız ve reklam amacıyla üçüncü kişilerle paylaşmayız.</P>

      <H2>2. Veri Minimizasyonu</H2>
      <UL>
        <li>Fatura için girilen T.C. kimlik/vergi numarası ve adres bilgileri, fatura düzenlendikten sonra ve her durumda en geç 24 saat içinde sistemimizden kalıcı olarak silinir; işlem geçmişinde yalnızca geri döndürülemez şekilde maskelenmiş hali (ör. <em>Ah*** Yıl***</em>) tutulur.</li>
        <li>Kredi/banka kartı bilgileri tarafımızca görülmez ve saklanmaz; ödeme, Türkiye Cumhuriyet Merkez Bankası lisanslı PayTR altyapısında gerçekleşir.</li>
        <li>Menü ziyaretçilerinden üyelik veya kimlik bilgisi istenmez. Menü görüntülenme sayısı kişiyle ilişkilendirilmeden, yalnızca toplam sayı olarak tutulur.</li>
      </UL>

      <H2>3. Verilerin Tutulduğu Yer</H2>
      <P>
        Veritabanımız, uygulama sunucularımız, görseller ve oturum bilgileri Türkiye&apos;deki sunucularımızda
        bulunmaktadır; kişisel verileriniz yurt dışına aktarılmamaktadır. Giriş, Google hesabınızla yapılır;
        bu sırada Google&apos;a tarafımızca veri gönderilmez. Ayrıntılar için{" "}
        <Link href="/legal/kvkk" className={a}>Aydınlatma Metni&apos;nin 4. maddesine</Link> bakınız.
      </P>

      <H2>4. Bilgi Güvenliği Tedbirleri</H2>
      <P>KVKK m.12 uyarınca aldığımız başlıca teknik ve idari tedbirler:</P>
      <UL>
        <li>Tüm bağlantılarda HTTPS/TLS şifreleme,</li>
        <li>Şifre tutulmaması; girişin Google hesabı üzerinden yapılması ve oturumların imzalı, yalnızca sunucunun okuyabildiği (httpOnly) çerezlerle yönetilmesi,</li>
        <li>Yönetim paneline erişimin yetki ile sınırlandırılması ve her işletmenin yalnızca kendi verisine erişebilmesi,</li>
        <li>Sunucu erişiminin anahtar tabanlı kimlik doğrulama ile sınırlandırılması,</li>
        <li>Hassas fatura verilerinin işlem sonrası imha edilmesi ve maskelenmesi,</li>
        <li>Hizmet sağlayıcılarla gizlilik ve veri koruma yükümlülükleri içeren sözleşmeler yapılması.</li>
      </UL>

      <H2>5. Veri İhlali</H2>
      <P>
        Kişisel verilerin kanuni olmayan yollarla başkaları tarafından elde edilmesi halinde, KVKK m.12/5 ve Kurul
        kararları uyarınca durum en kısa sürede ve en geç 72 saat içinde Kişisel Verileri Koruma Kurulu&apos;na,
        makul en kısa sürede de etkilenen kişilere bildirilir.
      </P>

      <H2>6. Restoran Müşterilerinin Verileri</H2>
      <P>
        İşletmelerin menü sayfaları üzerinden müşterilerinden topladığı değerlendirme ve iletişim bilgileri
        bakımından veri sorumlusu ilgili işletmedir; {COMPANY.brand} bu veriler için veri işleyen sıfatıyla hareket
        eder. Bkz. <Link href="/legal/menu-privacy" className={a}>Menü Ziyaretçileri Aydınlatma Metni</Link>.
      </P>

      <H2>7. Çerezler</H2>
      <P>
        Sitemizde yalnızca hizmetin çalışması için zorunlu çerezler ve benzeri teknolojiler kullanılmaktadır.
        Ayrıntılar: <Link href="/legal/cookies" className={a}>Çerez Politikası</Link>.
      </P>

      <H2>8. Çocukların Verileri</H2>
      <P>
        Platform işletmelere yönelik bir hizmettir; üyelik için 18 yaşını doldurmuş olmak gerekir. 18 yaş altındaki
        kişilere ait verileri bilerek toplamayız.
      </P>

      <H2>9. Haklarınız ve İletişim</H2>
      <P>
        KVKK m.11 kapsamındaki haklarınızı kullanmak için <strong>{COMPANY.email}</strong> adresine yazabilirsiniz.
        Başvuru yöntemleri Aydınlatma Metni&apos;nin 7. maddesinde açıklanmıştır.
      </P>

      <H2>10. Değişiklikler</H2>
      <P>
        Bu politika mevzuat veya hizmetlerimizdeki değişikliklere göre güncellenebilir. Güncel metin her zaman bu
        sayfada yayınlanır; önemli değişiklikler üyelere e-posta veya panel bildirimi ile duyurulur.
      </P>
    </article>
  );
}
