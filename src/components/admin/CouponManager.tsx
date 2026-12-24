"use client";

import { useTransition } from "react";
import Link from "next/link";
import type { Coupon } from "@prisma/client";
import { Search, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { setCouponUsed } from "@/actions/wheel-actions";
import { formatDate, formatDateTime } from "@/lib/dates";

export default function CouponManager({ coupons, query }: { coupons: Coupon[]; query: string }) {
  const [pending, startTransition] = useTransition();

  const mark = (coupon: Coupon, used: boolean) =>
    startTransition(async () => {
      try {
        const result = await setCouponUsed(coupon.id, used);
        if (!result.success) toast.error(result.error);
        else toast.success(used ? `${coupon.code} kullanıldı olarak işaretlendi` : `${coupon.code} tekrar kullanılabilir`);
      } catch {
        toast.error("İşlem yapılamadı.");
      }
    });

  return (
    <Card id="kuponlar" className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5 text-purple-600" /> Kuponlar
        </CardTitle>
        <CardDescription>Müşterinin gösterdiği kodu arayın, ödülü verince kullanıldı olarak işaretleyin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action="/admin/marketing#kuponlar" className="flex max-w-sm gap-2">
          <Input
            key={query}
            name="kupon"
            defaultValue={query}
            placeholder="Kupon kodu"
            aria-label="Kupon kodu"
            autoComplete="off"
            className="font-mono uppercase"
          />
          <Button type="submit" variant="outline"><Search className="mr-2 h-4 w-4" /> Bul</Button>
          {query && (
            <Button asChild variant="ghost"><Link href="/admin/marketing#kuponlar">Temizle</Link></Button>
          )}
        </form>

        {coupons.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {query ? `"${query}" kodlu kupon bulunamadı.` : "Henüz kupon kazanılmadı."}
          </p>
        ) : (
          <ul className="divide-y rounded-lg border dark:divide-gray-700 dark:border-gray-700">
            {coupons.map((c) => {
              const expired = c.expiresAt.getTime() <= Date.now();
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <div>
                    <p className="font-semibold">
                      <span className="mr-2 font-mono tracking-widest">{c.code}</span>
                      {c.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {c.usedAt
                        ? `Kullanıldı: ${formatDateTime(c.usedAt)}`
                        : expired
                          ? `Süresi doldu: ${formatDate(c.expiresAt)}`
                          : `Son gün: ${formatDate(c.expiresAt)}`}
                    </p>
                  </div>
                  {c.usedAt ? (
                    <Button size="sm" variant="ghost" disabled={pending} onClick={() => mark(c, false)}>Geri al</Button>
                  ) : expired ? null : (
                    <Button size="sm" disabled={pending} onClick={() => mark(c, true)}>Kullanıldı işaretle</Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!query && coupons.length === 50 && (
          <p className="text-xs text-muted-foreground">Son 50 kupon gösteriliyor. Daha eskiler için kodu arayın.</p>
        )}
      </CardContent>
    </Card>
  );
}
