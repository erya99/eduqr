import { COMPANY, LEGAL_UPDATED } from "@/lib/legal";

export function DocTitle({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) {
  return (
    <header className="pb-4 border-b mb-6">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{children}</h1>
      {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
      <p className="text-sm text-gray-500 mt-2">Son güncelleme: {LEGAL_UPDATED}</p>
    </header>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg md:text-xl font-semibold text-gray-900 mt-8 mb-3">{children}</h2>;
}

export function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="font-semibold text-gray-900 mt-4 mb-2">{children}</h3>;
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="leading-relaxed mb-3">{children}</p>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc pl-5 space-y-1.5 mb-3">{children}</ul>;
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto mb-4 -mx-2 px-2">
      <table className="w-full text-sm border border-gray-200 rounded-lg">
        <thead className="bg-gray-50">
          <tr>
            {head.map((h) => (
              <th key={h} className="text-left font-semibold text-gray-900 p-2.5 border-b border-gray-200 align-top">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-gray-100 last:border-0">
              {r.map((c, j) => (
                <td key={j} className="p-2.5 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CompanyBox() {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm space-y-1 mb-4">
      <p><strong>Unvan:</strong> {COMPANY.legalName} (&quot;{COMPANY.brand}&quot;)</p>
      <p><strong>Adres:</strong> {COMPANY.address}</p>
      <p><strong>Vergi Dairesi / No:</strong> {COMPANY.taxOffice} / {COMPANY.taxNumber}</p>
      {COMPANY.mersis && <p><strong>MERSİS No:</strong> {COMPANY.mersis}</p>}
      <p><strong>E-posta:</strong> {COMPANY.email}</p>
      {COMPANY.kep && <p><strong>KEP:</strong> {COMPANY.kep}</p>}
      <p><strong>Telefon:</strong> {COMPANY.phone}</p>
      <p><strong>Web:</strong> {COMPANY.website}</p>
    </div>
  );
}
