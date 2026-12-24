import type { Metadata } from "next";
import { COMPANY } from "@/lib/legal";
import { DocTitle, H2, P, UL } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "İptal ve İade Koşulları | EduQR",
  description: "EduQR abonelik iptal ve iade koşulları.",
};

export default function RefundPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>İptal ve İade Koşulları</DocTitle>

      <H2>1. Abonelik İptali</H2>
      <UL>
        <li>Abonelikler otomatik yenilenmez; bu nedenle ayrıca bir iptal işlemi yapmanıza gerek yoktur. Süre sonunda ödeme yapmazsanız abonelik kendiliğinden sona erer.</li>
        <li>Hesabınızı kapatmak isterseniz {COMPANY.email} adresine kayıtlı e-postanızdan yazabilirsiniz.</li>
      </UL>

      <H2>2. İade</H2>
      <UL>
        <li>Hizmet ödeme anında elektronik olarak etkinleştirildiğinden, başlamış bir dönemin kalan süresi için kural olarak ücret iadesi yapılmaz.</li>
        <li>Mükerrer (iki kez) çekim, hatalı tutarda çekim veya hizmetin Satıcı kaynaklı nedenlerle hiç sunulamaması hallerinde ilgili tutar tam olarak iade edilir.</li>
        <li>Satıcı kaynaklı uzun süreli ve esaslı hizmet kesintilerinde, kullanılamayan süre kadar ek süre tanınır veya bu süreye karşılık gelen bedel iade edilir.</li>
      </UL>

      <H2>3. İade Süreci</H2>
      <P>
        İade talebinizi sipariş numaranızla birlikte {COMPANY.email} adresine iletiniz. Uygun bulunan iadeler, talebin
        onaylanmasından itibaren 14 gün içinde ödemenin yapıldığı karta PayTR aracılığıyla yapılır. İadenin hesabınıza
        yansıma süresi bankanıza bağlıdır.
      </P>
    </article>
  );
}
