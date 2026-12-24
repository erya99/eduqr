import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_LINKS } from "@/lib/legal";
import { CompanyBox, DocTitle, H2 } from "@/components/legal/Doc";

export const metadata: Metadata = {
  title: "Yasal Bilgiler | EduQR",
  description: "EduQR hizmet sağlayıcı bilgileri ve yasal metinler.",
};

export default function LegalIndexPage() {
  return (
    <article className="text-gray-700">
      <DocTitle>Yasal Bilgiler</DocTitle>
      <H2>Hizmet Sağlayıcı Bilgileri</H2>
      <p className="text-sm text-gray-500 mb-3">6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun m.3 uyarınca</p>
      <CompanyBox />
      <H2>Yasal Metinler</H2>
      <ul className="space-y-2">
        {LEGAL_LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-blue-600 underline">{l.label}</Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
