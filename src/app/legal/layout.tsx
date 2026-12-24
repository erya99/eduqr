import Link from "next/link";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { LEGAL_LINKS } from "@/lib/legal";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex-grow container mx-auto px-4 py-12 max-w-4xl">
        <nav aria-label="Yasal metinler" className="flex flex-wrap gap-2 mb-6">
          {LEGAL_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs md:text-sm px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-700 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="bg-white p-6 md:p-12 rounded-2xl shadow-sm border border-gray-100 max-w-none">
          {children}
        </div>
      </div>
      <Footer />
    </main>
  );
}
