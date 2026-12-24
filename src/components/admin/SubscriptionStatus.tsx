import type { Payment } from "@prisma/client";
import { CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/dates";
import { planFromAmount } from "@/lib/plans";

const DAY = 24 * 60 * 60 * 1000;
const PENDING_WINDOW = 60 * 60 * 1000; // Ödeme sayfası 30 dakikada kapanır; 1 saat sonrası yarım kalmıştır
const UNLIMITED_DAYS = 3650; // Süper yönetici "sınırsız" için 100 yıl veriyor

const PLAN_LABELS: Record<string, string> = { monthly: "Aylık Paket", yearly: "Yıllık Paket" };

function paymentStatus(p: Payment, now: number) {
  if (p.status === "success") return { label: "Ödendi", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" };
  if (p.status === "failed") return { label: "Başarısız", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" };
  const waiting = now - p.createdAt.getTime() < PENDING_WINDOW;
  return { label: waiting ? "Bekliyor" : "Tamamlanmadı", className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300" };
}

export default function SubscriptionStatus({ subscriptionEnds, payments }: { subscriptionEnds: Date | null; payments: Payment[] }) {
  const now = Date.now();
  const daysLeft = subscriptionEnds ? Math.ceil((subscriptionEnds.getTime() - now) / DAY) : 0;
  const isActive = daysLeft > 0;
  const isUnlimited = daysLeft > UNLIMITED_DAYS;

  return (
    <div className="w-full max-w-5xl space-y-6 px-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <CalendarClock className="h-6 w-6 text-muted-foreground" />
            <div>
              <p className="font-semibold">
                {isUnlimited ? "Aboneliğiniz süresiz" : isActive ? "Aboneliğiniz aktif" : "Aktif aboneliğiniz yok"}
              </p>
              {subscriptionEnds && !isUnlimited && (
                <p className="text-sm text-muted-foreground">
                  {isActive ? "Bitiş tarihi" : "Bittiği tarih"}: {formatDate(subscriptionEnds)}
                </p>
              )}
            </div>
          </div>
          {isActive && !isUnlimited && (
            <p className={daysLeft <= 7 ? "text-amber-600 dark:text-amber-400" : ""}>
              <span className="text-3xl font-bold">{daysLeft}</span> gün kaldı
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ödeme Geçmişi</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz ödeme yok.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Paket</TableHead>
                  <TableHead>Tutar (KDV dahil)</TableHead>
                  <TableHead>Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => {
                  const status = paymentStatus(p, now);
                  const plan = p.planType ?? planFromAmount(Number(p.amount));
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="whitespace-nowrap">{formatDate(p.paidAt ?? p.createdAt)}</TableCell>
                      <TableCell>{(plan && PLAN_LABELS[plan]) || "-"}</TableCell>
                      <TableCell className="whitespace-nowrap">{Number(p.amount).toLocaleString("tr-TR")} ₺</TableCell>
                      <TableCell>
                        <span className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
