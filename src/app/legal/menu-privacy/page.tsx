import type { Metadata } from "next";
import { COMPANY } from "@/lib/legal";
import { DocTitle, H2, P, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Menü Ziyaretçileri Aydınlatma Metni | EduQR",
  description: "QR menü görüntüleyen ve değerlendirme bırakan kişiler için aydınlatma metni.",
};

export default function MenuPrivacyPage() {
  return (
    <article className="text-gray-700">
      <DocTitle subtitle="QR kod ile menü görüntüleyen ve işletmelere değerlendirme bırakan kişiler için">
        Menü Ziyaretçileri Aydınlatma Metni
      </DocTitle>

      <H2>1. Veri Sorumlusu ve Veri İşleyen</H2>
      <P>
        Görüntülediğiniz dijital menü, ilgili restoran/kafe işletmesine aittir. Menü üzerinden bıraktığınız
        değerlendirme ve iletişim bilgileri bakımından <strong>veri sorumlusu, menüsünü görüntülediğiniz
        işletmedir</strong>. {COMPANY.brand} ({COMPANY.legalName}), işletmeye yazılım altyapısı sağlayan{" "}
        <strong>veri işleyen</strong> sıfatıyla, yalnızca işletmenin talimatları doğrultusunda ve bu hizmetin
        sunulması amacıyla hareket eder.
      </P>

      <H2>2. Hangi Veriler İşlenir?</H2>
      <UL>
        <li>
          <strong>Menüyü yalnızca görüntülediğinizde:</strong> Kimlik veya üyelik bilgisi istenmez. Sayfanın
          çalışması için IP adresiniz ve tarayıcı bilgileriniz sunucu kayıtlarında (5651 sayılı Kanun gereği) tutulur;
          menü görüntülenme sayısı kişiyle ilişkilendirilmeden toplam olarak sayılır. Menü ve ürün görselleri
          Türkiye’deki kendi sunucularımızdan sunulur.
        </li>
        <li>
          <strong>Değerlendirme bıraktığınızda:</strong> Puanınız, yorumunuz ve <em>isteğe bağlı olarak</em>{" "}
          yazdığınız ad veya telefon numarası.
        </li>
        <li>
          <strong>Ödül çarkını kullandığınızda:</strong> Son çevirme zamanı ve kazandığınız kupon, kendi
          cihazınızın tarayıcı belleğinde (localStorage) tutulur. Çarkın tekrar çevrilmesini engellemek için cihazınıza
          24 saatlik, sizi tanımlamayan zorunlu bir çerez kaydedilir. Kupon kodu, ödül adı, geçerlilik ve kullanım tarihi,
          işletmenin kuponu doğrulayabilmesi için kimliğinizle ilişkilendirilmeden sunucuda da saklanır.
        </li>
        <li>
          <strong>Menü asistanı (arama):</strong> Yazdığınız aramalar cihazınızda işlenir, kaydedilmez ve sunucuya
          gönderilmez.
        </li>
      </UL>

      <H2>3. Amaç ve Hukuki Sebep</H2>
      <P>
        Değerlendirmeler, işletmenin hizmet kalitesini ölçmesi ve gerektiğinde sizinle iletişime geçebilmesi
        amacıyla, işletmenin meşru menfaati (KVKK m.5/2-f) ve sizin bu bilgileri kendiliğinizden paylaşmanız
        kapsamında işlenir. Sunucu kayıtları 5651 sayılı Kanun&apos;dan doğan hukuki yükümlülük (m.5/2-ç) kapsamında
        tutulur.
      </P>

      <H2>4. Aktarım</H2>
      <P>
        Değerlendirmeniz yalnızca ilgili işletmenin yönetim paneline iletilir, herkese açık yayınlanmaz ve başka
        işletmelerle paylaşılmaz. Veriler Türkiye&apos;deki sunucularımızda saklanır. Yetkili kamu kurumlarına
        yalnızca kanuni talep halinde aktarılabilir.
      </P>

      <H2>5. Saklama Süresi</H2>
      <P>
        Değerlendirmeler, işletme tarafından silinene veya işletmenin üyeliği sona erene kadar saklanır. Sunucu
        kayıtları 1-2 yıl saklanır.
      </P>

      <H2>6. Haklarınız</H2>
      <P>
        KVKK m.11 kapsamındaki haklarınızı öncelikle veri sorumlusu olan işletmeye karşı kullanabilirsiniz. İşletmeye
        ulaşamamanız halinde <strong>{COMPANY.email}</strong> adresine yazabilirsiniz; talebiniz ilgili işletmeye
        iletilir ve teknik olarak gereken destek sağlanır.
      </P>
      <P>
        <strong>Önemli:</strong> Lütfen yorum alanına sağlık durumu, alerji teşhisi gibi özel nitelikli kişisel
        veriler veya üçüncü kişilere ait bilgiler yazmayınız.
      </P>
    </article>
  );
}
