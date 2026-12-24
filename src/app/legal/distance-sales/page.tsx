import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, TRIAL_DAYS } from "@/lib/legal";
import { CompanyBox, DocTitle, H2, P, Table, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Mesafeli Hizmet Sözleşmesi ve Ön Bilgilendirme | EduQR",
  description: "EduQR abonelik paketleri için ön bilgilendirme formu ve mesafeli hizmet sözleşmesi.",
};

const a = "text-blue-600 underline";

export default function DistanceSalesPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>Ön Bilgilendirme Formu ve Mesafeli Hizmet Sözleşmesi</DocTitle>

      <H2>1. Hizmet Sağlayıcı (Satıcı)</H2>
      <CompanyBox />

      <H2>2. Alıcı</H2>
      <P>
        Platforma üye olan ve ödeme ekranında fatura bilgilerini giren gerçek veya tüzel kişi (&quot;Alıcı&quot;).
        Alıcı bilgileri ödeme sırasında girilen fatura bilgileri ve üyelik kayıtlarından oluşur.
      </P>

      <H2>3. Hizmet, Fiyat ve Ödeme</H2>
      <Table
        head={["Paket", "Süre", "Bedel (KDV hariç)", "Toplam (KDV %20 dahil)"]}
        rows={[
          ["Aylık Paket", "1 ay", "250,00 TL", "300,00 TL"],
          ["Yıllık Paket", "12 ay", "2.500,00 TL", "3.000,00 TL"],
        ]}
      />
      <UL>
        <li><strong>Ücretsiz deneme:</strong> Yeni üyelere, işletme kaydının oluşturulduğu andan itibaren {TRIAL_DAYS} gün boyunca tüm özellikler ücretsiz sunulur. Deneme için ödeme bilgisi istenmez ve deneme süresi sonunda kendiliğinden ücretli aboneliğe dönüşmez.</li>
        <li>Fiyatlar ödeme anındaki fiyatlardır; güncel fiyatlar Fiyatlandırma sayfasında yer alır. Ödeme ekranında gösterilen toplam tutar esastır.</li>
        <li>Ödeme, PayTR altyapısı üzerinden kredi/banka kartı ile tek seferde alınır. Kart bilgileri Satıcı tarafından görülmez ve saklanmaz.</li>
        <li>Ek vergi, teslimat veya gizli ücret yoktur. Bankanızın uygulayabileceği ücretlerden Satıcı sorumlu değildir.</li>
        <li><strong>Otomatik yenileme yoktur.</strong> Süre sonunda abonelik kendiliğinden sona erer; yeni dönem için Alıcı&apos;nın yeniden ödeme yapması gerekir.</li>
        <li>Fatura, Alıcı&apos;nın girdiği bilgilerle elektronik ortamda düzenlenir.</li>
      </UL>

      <H2>4. İfa (Hizmetin Başlaması)</H2>
      <P>
        Hizmet, ödemenin onaylanmasıyla birlikte elektronik ortamda <strong>anında</strong> Alıcı&apos;nın hesabında
        etkinleştirilir. Fiziksel teslimat yoktur.
      </P>

      <H2>5. Cayma Hakkı</H2>
      <P>
        Hizmet, işletmelere yönelik olup Alıcı tarafından ticari veya mesleki amaçla satın alınır. Bu nedenle Alıcı
        kural olarak 6502 sayılı Kanun anlamında tüketici değildir ve tüketicilere tanınan cayma hakkı uygulanmaz.
      </P>
      <P>
        Alıcı&apos;nın tüketici sayıldığı hallerde ise, Mesafeli Sözleşmeler Yönetmeliği m.15/1-(ğ) uyarınca{" "}
        <strong>elektronik ortamda anında ifa edilen hizmetlere</strong> ilişkin sözleşmelerde cayma hakkı
        kullanılamaz. Alıcı, ödemeyi onaylayarak hizmetin derhal ifasına başlanmasını talep ettiğini ve bu nedenle
        cayma hakkını kaybedeceğini bildiğini kabul eder. İade talepleri için{" "}
        <Link href="/legal/refund" className={a}>İptal ve İade Koşulları</Link> geçerlidir.
      </P>

      <H2>6. Tarafların Yükümlülükleri</H2>
      <P>
        Satıcı, hizmeti{" "}
        <Link href="/legal/terms" className={a}>Kullanım Koşulları</Link>&apos;na uygun olarak sunmakla; Alıcı, bedeli
        ödemek ve hizmeti Kullanım Koşulları&apos;na uygun kullanmakla yükümlüdür. Kullanım Koşulları bu sözleşmenin
        ayrılmaz parçasıdır.
      </P>

      <H2>7. Şikâyet ve Uyuşmazlık</H2>
      <P>
        Şikâyetlerinizi {COMPANY.email} adresine veya {COMPANY.phone} numarasına iletebilirsiniz. Uyuşmazlıklarda{" "}
        {COMPANY.court} Mahkemeleri ve İcra Daireleri yetkilidir. Alıcı&apos;nın tüketici olması halinde, Ticaret
        Bakanlığınca her yıl ilan edilen parasal sınırlar dahilinde yerleşim yerindeki veya işlemin yapıldığı
        yerdeki Tüketici Hakem Heyeti&apos;ne, bu sınırların üzerinde Tüketici Mahkemesi&apos;ne başvurabilir.
      </P>

      <H2>8. Yürürlük</H2>
      <P>
        Alıcı, ödeme ekranında bu Ön Bilgilendirme Formu ve Mesafeli Hizmet Sözleşmesi&apos;ni okuduğunu ve kabul
        ettiğini onaylayıp ödemeyi tamamladığında sözleşme kurulmuş olur. Sözleşme metni bu sayfada sürekli
        erişilebilir durumdadır; onay kaydı ve ödeme kaydı Satıcı tarafından saklanır.
      </P>
    </article>
  );
}
