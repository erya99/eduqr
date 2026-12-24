import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/legal";
import { CompanyBox, DocTitle, H2, H3, P, Table, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | EduQR",
  description: "6698 sayılı KVKK kapsamında üyeler ve site ziyaretçileri için aydınlatma metni.",
};

export default function KvkkPage() {
  return (
    <article className="text-gray-700">
      <DocTitle subtitle="Üyeler, üye adayları ve internet sitesi ziyaretçileri için">
        Kişisel Verilerin İşlenmesine İlişkin Aydınlatma Metni
      </DocTitle>

      <P>
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) m.10 ve Aydınlatma
        Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca, {COMPANY.brand}{" "}
        platformunu (eduqr.tr) ziyaret eden ve üye olan kişileri bilgilendirmek amacıyla hazırlanmıştır. Bu metin
        bir onay veya rıza metni değildir; yalnızca bilgilendirme amaçlıdır.
      </P>
      <P>
        Restoran menülerini QR kod ile görüntüleyen ve işletmelere yorum bırakan kişiler için ayrı bir metin
        bulunmaktadır:{" "}
        <Link href="/legal/menu-privacy" className="text-blue-600 underline">Menü Ziyaretçileri Aydınlatma Metni</Link>.
      </P>

      <H2>1. Veri Sorumlusu</H2>
      <CompanyBox />

      <H2>2. İşlenen Kişisel Veriler, Amaçlar ve Hukuki Sebepler</H2>
      <Table
        head={["Veri kategorisi", "Veriler", "İşleme amacı", "Hukuki sebep (KVKK m.5/2)"]}
        rows={[
          [
            "Kimlik",
            "Ad, soyad; fatura için T.C. kimlik no (şahıs) veya vergi no",
            "Üyelik oluşturma, sözleşmenin kurulması, fatura düzenleme",
            "(c) sözleşmenin kurulması/ifası; (ç) hukuki yükümlülük (VUK)",
          ],
          [
            "İletişim",
            "E-posta, telefon, fatura adresi",
            "Hesap doğrulama, hizmet bildirimleri, destek talepleri, faturalama",
            "(c) sözleşmenin ifası; (ç) hukuki yükümlülük",
          ],
          [
            "Müşteri işlem",
            "İşletme adı, menü içerikleri, abonelik bilgisi, sipariş/ödeme numarası, ödeme tutarı ve durumu",
            "Hizmetin sunulması, abonelik yönetimi, muhasebe kayıtları",
            "(c) sözleşmenin ifası; (ç) hukuki yükümlülük (VUK, TTK)",
          ],
          [
            "Finans",
            "Vergi dairesi, fatura bilgileri. Kart bilgileri EduQR tarafından görülmez ve saklanmaz.",
            "Ödemenin alınması ve fatura düzenlenmesi",
            "(c) sözleşmenin ifası; (ç) hukuki yükümlülük",
          ],
          [
            "İşlem güvenliği",
            "IP adresi, giriş-çıkış kayıtları, cihaz ve tarayıcı bilgisi, oturum bilgileri",
            "Hesap güvenliği, kötüye kullanımın önlenmesi, 5651 sayılı Kanun kapsamındaki trafik kaydı yükümlülüğü",
            "(ç) hukuki yükümlülük (5651); (f) meşru menfaat",
          ],
          [
            "Görsel",
            "Yüklediğiniz logo, kapak ve ürün görselleri (kişi içermesi halinde)",
            "Dijital menünün yayınlanması",
            "(c) sözleşmenin ifası",
          ],
          [
            "Hukuki işlem",
            "Talep, şikâyet ve yazışmalar",
            "Taleplerin yanıtlanması, uyuşmazlıkların çözümü",
            "(e) bir hakkın tesisi, kullanılması veya korunması",
          ],
        ]}
      />
      <P>
        Özel nitelikli kişisel veri (sağlık, biyometrik, din vb.) talep edilmemektedir. Lütfen menü içeriklerine
        veya açıklama alanlarına bu tür veriler girmeyiniz.
      </P>

      <H2>3. Toplama Yöntemi</H2>
      <P>
        Kişisel verileriniz; Google ile giriş, yönetim paneli, abonelik/fatura formu, ödeme altyapısı,
        e-posta, telefon ve WhatsApp üzerinden yaptığınız yazışmalar ile çerezler ve sunucu kayıtları aracılığıyla,
        kısmen veya tamamen otomatik yollarla elektronik ortamda toplanmaktadır.
      </P>

      <H2>4. Kişisel Verilerin Aktarılması</H2>
      <H3>4.1. Yurt içine aktarım</H3>
      <UL>
        <li><strong>PayTR Ödeme ve Elektronik Para Kuruluşu A.Ş.</strong> (Türkiye): ödemenin alınması için ad-soyad/unvan, e-posta, telefon, adres, sipariş tutarı. Kart bilgileri doğrudan PayTR tarafından işlenir.</li>
        <li><strong>Mali müşavir / muhasebe hizmet sağlayıcısı ve e-fatura/e-arşiv entegratörü:</strong> fatura düzenlenmesi için fatura bilgileri.</li>
        <li><strong>Sunucu barındırma hizmeti sağlayıcısı</strong> (sunucular Türkiye&apos;de): veritabanı ve uygulamanın barındırılması.</li>
        <li><strong>Yetkili kamu kurum ve kuruluşları</strong> (Gelir İdaresi Başkanlığı, mahkemeler, savcılıklar, BTK vb.): kanuni yükümlülük ve talep halinde.</li>
      </UL>

      <H3>4.2. Yurt dışına aktarım</H3>
      <P>
        Kişisel verileriniz <strong>yurt dışına aktarılmamaktadır</strong>. Veritabanımız, uygulama sunucularımız,
        yüklediğiniz görseller ve oturum bilgileriniz Türkiye&apos;deki sunucularımızda tutulmaktadır.
      </P>

      <H3>4.3. Google ile giriş</H3>
      <P>
        Platforma giriş, Google hesabınız ile yapılmaktadır. &quot;Google ile devam et&quot; seçeneğini
        kullandığınızda Google&apos;ın sayfasına yönlendirilirsiniz; Google bu işlemi kendi gizlilik politikası
        kapsamında, kendi veri sorumlusu sıfatıyla yürütür. Bu işlem sırasında tarafımızca Google&apos;a kişisel
        veriniz gönderilmez; Google&apos;dan yalnızca adınız, e-posta adresiniz ve e-posta adresinizin doğrulanmış
        olduğu bilgisi alınır. Sitemizde Google&apos;a ait bir script veya takip aracı bulunmaz; siz giriş butonuna
        tıklamadıkça Google&apos;a herhangi bir bilgi iletilmez. Google&apos;ın veri işleme faaliyetleri hakkında
        bilgi için Google Gizlilik Politikası&apos;nı inceleyebilirsiniz.
      </P>

      <H2>5. Saklama Süreleri</H2>
      <Table
        head={["Veri", "Saklama süresi"]}
        rows={[
          ["Üyelik ve hesap verileri", "Üyelik süresince; hesabın kapanmasından sonra olası uyuşmazlıklar için genel zamanaşımı süresi (10 yıl) boyunca erişimi kısıtlı olarak"],
          ["Fatura formunda girilen T.C. kimlik/vergi no ve adres", "Fatura düzenlenince, her durumda en geç 24 saat içinde sistemimizden kalıcı olarak silinir; işlem kaydında yalnızca maskelenmiş hali tutulur. Düzenlenen faturanın kendisi VUK ve TTK gereği 5-10 yıl muhasebe kayıtlarında saklanır."],
          ["Ödeme ve abonelik kayıtları", "10 yıl (TTK m.82, VUK m.253)"],
          ["Trafik ve erişim kayıtları (IP, log)", "1 yıl, en fazla 2 yıl (5651 sayılı Kanun)"],
          ["Destek yazışmaları", "Talebin sonuçlanmasından itibaren 2 yıl"],
          ["Menü içerikleri ve görseller", "Üyelik süresince; hesabın kapanmasıyla silinir"],
        ]}
      />
      <P>
        Süre sona erdiğinde veriler silinir, yok edilir veya anonim hale getirilir (Kişisel Verilerin Silinmesi,
        Yok Edilmesi veya Anonim Hale Getirilmesi Hakkında Yönetmelik).
      </P>

      <H2>6. KVKK m.11 Kapsamındaki Haklarınız</H2>
      <UL>
        <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme,</li>
        <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
        <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,</li>
        <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme,</li>
        <li>KVKK m.7 çerçevesinde silinmesini veya yok edilmesini isteme,</li>
        <li>Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme,</li>
        <li>Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme,</li>
        <li>Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme.</li>
      </UL>

      <H2>7. Başvuru Yöntemi</H2>
      <P>
        Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca, başvurunuzu Türkçe olarak; ad-soyad,
        imza, T.C. kimlik numarası (yabancılar için uyruk ve pasaport no), adres, varsa e-posta/telefon ve talep
        konusunu içerecek şekilde:
      </P>
      <UL>
        <li>Yukarıdaki adrese ıslak imzalı dilekçe ile şahsen veya noter aracılığıyla,</li>
        <li>KEP adresimize güvenli elektronik imza veya mobil imza ile,</li>
        <li>Sistemimizde kayıtlı e-posta adresinizden <strong>{COMPANY.email}</strong> adresine</li>
      </UL>
      <P>
        iletebilirsiniz. Başvurular en geç <strong>30 gün</strong> içinde ücretsiz olarak sonuçlandırılır; işlemin
        ayrıca bir maliyet gerektirmesi halinde Kurul&apos;ca belirlenen tarife uygulanabilir. Başvurunuzun
        reddedilmesi, cevabın yetersiz bulunması veya süresinde cevap verilmemesi halinde, cevabı öğrendiğiniz
        tarihten itibaren 30 gün ve her halde başvuru tarihinden itibaren 60 gün içinde Kişisel Verileri Koruma
        Kurulu&apos;na şikâyette bulunabilirsiniz (KVKK m.14).
      </P>
    </article>
  );
}
