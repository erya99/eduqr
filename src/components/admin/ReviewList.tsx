"use client";

import { useState, useTransition } from "react";
import type { Review } from "@prisma/client";
import { Calendar, CheckCheck, MailOpen, Mail, MessageCircle, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReviewDeleteButton from "@/components/admin/ReviewDeleteButton";
import { markAllReviewsRead, setReviewRead } from "@/actions/review-actions";
import { formatDateTime } from "@/lib/dates";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex" role="img" aria-label={`5 üzerinden ${rating}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200 dark:text-gray-700"}`}
        />
      ))}
    </div>
  );
}

export default function ReviewList({ reviews }: { reviews: Review[] }) {
  const [rating, setRating] = useState(0); // 0 = tüm puanlar
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pending, startTransition] = useTransition();

  const unreadCount = reviews.filter((r) => !r.isRead).length;
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const visible = reviews.filter((r) => (rating === 0 || r.rating === rating) && (!unreadOnly || !r.isRead));

  const run = (action: () => Promise<void>) =>
    startTransition(async () => {
      try {
        await action();
      } catch {
        toast.error("İşlem yapılamadı.");
      }
    });

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground bg-muted/20 rounded-xl border-2 border-dashed">
        <MessageCircle className="w-10 h-10 mb-4 opacity-20" />
        <p>Henüz bir değerlendirme almadınız.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Ortalama puan", `${average.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / 5`],
          ["Toplam yorum", reviews.length],
          ["Okunmamış", unreadCount],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-white p-3 shadow-sm dark:bg-gray-800">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold sm:text-2xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          aria-label="Puan filtresi"
          className="h-9 rounded-md border bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        >
          <option value={0}>Tüm puanlar</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} yıldız ({reviews.filter((r) => r.rating === n).length})</option>
          ))}
        </select>
        <Button
          size="sm"
          variant={unreadOnly ? "default" : "outline"}
          aria-pressed={unreadOnly}
          onClick={() => setUnreadOnly(!unreadOnly)}
        >
          Okunmamışlar
        </Button>
        {unreadCount > 0 && (
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(markAllReviewsRead)}>
            <CheckCheck className="mr-2 h-4 w-4" /> Tümünü okundu yap
          </Button>
        )}
      </div>

      {visible.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Bu filtreye uyan değerlendirme yok.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((review) => (
          <Card
            key={review.id}
            className={`group border-l-4 transition-shadow hover:shadow-lg ${review.isRead ? "border-l-border" : "border-l-blue-600"}`}
          >
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  {review.contactInfo || "Anonim Müşteri"}
                  {!review.isRead && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">Yeni</span>
                  )}
                </CardTitle>
                <Stars rating={review.rating} />
              </div>
              <div className="flex">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400"
                  disabled={pending}
                  title={review.isRead ? "Okunmadı yap" : "Okundu yap"}
                  aria-label={review.isRead ? "Okunmadı yap" : "Okundu yap"}
                  onClick={() => run(() => setReviewRead(review.id, !review.isRead))}
                >
                  {review.isRead ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4 text-blue-600" />}
                </Button>
                <ReviewDeleteButton reviewId={review.id} />
              </div>
            </CardHeader>
            <CardContent>
              {review.comment && (
                <div className="mt-3 rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm italic text-gray-600 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-300">
                  &quot;{review.comment}&quot;
                </div>
              )}
              <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {formatDateTime(review.createdAt)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
