import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle, H2, P, Table } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Çerez Politikası | EduQR",
  description: "EduQR çerez ve benzeri teknolojilerin kullanımı hakkında bilgilendirme.",
};

export default function CookiesPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>Çerez Politikası</DocTitle>

      <P>
        Bu politika, Kişisel Verileri Koruma Kurumu&apos;nun Çerez Uygulamaları Hakkında Rehberi dikkate alınarak
        eduqr.tr ve işletmelerin menü sayfalarında kullanılan çerezler ve tarayıcı depolama (localStorage)
        teknolojileri hakkında bilgi vermek amacıyla hazırlanmıştır.
      </P>

      <H2>1. Kullandığımız Çerezler</H2>
      <P>
        Sitemizde <strong>yalnızca zorunlu (kesinlikle gerekli) çerezler</strong> kullanılmaktadır. Analitik,
        reklam, hedefleme veya sosyal medya takip çerezi kullanılmamaktadır. Zorunlu çerezler, talep ettiğiniz
        hizmetin sunulması için gerekli olduğundan KVKK m.5/2-c (sözleşmenin ifası) ve m.5/2-f (meşru menfaat)
        kapsamında işlenir ve açık rızanıza bağlı değildir.
      </P>
      <Table
        head={["Ad", "Sağlayıcı", "Amaç", "Süre"]}
        rows={[
          ["eduqr_session", "EduQR", "Giriş yaptıktan sonra oturumunuzun sürdürülmesini sağlar (imzalı, httpOnly)", "30 gün veya çıkış yapana kadar"],
          ["eduqr_oauth", "EduQR", "Google ile giriş sırasında güvenlik doğrulaması (CSRF/PKCE) için kullanılır", "10 dakika"],
          ["eduqr_spin_…", "EduQR", "Ödül çarkının aynı işletmede 24 saat içinde tekrar çevrilmesini engeller (httpOnly, yalnızca çarkı çevirirseniz)", "24 saat"],
          ["cookieNotice_v2 (localStorage)", "EduQR", "Çerez bilgilendirmesini gördüğünüzü hatırlar", "Siz silene kadar"],
          ["theme (localStorage)", "EduQR", "Açık/koyu tema tercihini hatırlar", "Siz silene kadar"],
          ["Çark çevirme zamanı ve kupon (localStorage)", "EduQR", "Menüdeki ödül çarkının kısa sürede tekrar çevrilmesini engeller ve kazandığınız kuponu gösterir", "Siz silene kadar"],
        ]}
      />
      <P>
        Tüm çerezler EduQR&apos;a aittir (birinci taraf); üçüncü taraf çerez kullanılmaz. Ayrıntılar:{" "}
        <Link href="/legal/kvkk" className="text-blue-600 underline">KVKK Aydınlatma Metni</Link>.
      </P>

      <H2>2. Üçüncü Taraf Bağlantılar</H2>
      <P>
        WhatsApp, Instagram, LinkedIn veya Google yorum bağlantılarına tıkladığınızda ilgili platformun sitesine
        yönlendirilirsiniz; bu sitelerde ilgili platformun kendi çerez ve gizlilik politikaları geçerlidir. Bu
        bağlantılar sitemizde siz tıklamadan çerez yerleştirmez.
      </P>

      <H2>3. Çerezleri Nasıl Yönetebilirsiniz?</H2>
      <P>
        Tarayıcınızın ayarlarından çerezleri ve site verilerini silebilir veya engelleyebilirsiniz. Zorunlu
        çerezlerin engellenmesi halinde giriş yapma ve yönetim paneli gibi özellikler çalışmayabilir.
      </P>

      <H2>4. Değişiklikler</H2>
      <P>
        İleride analitik veya pazarlama amaçlı çerez kullanılması halinde, bu çerezler yalnızca açık rızanız
        alındıktan sonra ve &quot;Kabul Et&quot; ile eşit görünürlükte bir &quot;Reddet&quot; seçeneği sunularak
        etkinleştirilecektir.
      </P>
    </article>
  );
}
