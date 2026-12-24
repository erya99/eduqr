import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Day = { date: Date; views: number };

// `date` UTC gece yarısı olarak saklanan takvim günüdür
const dayLabel = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "UTC", day: "numeric", month: "short" });
const num = (n: number) => n.toLocaleString("tr-TR");

// Eksenin tepesi: 1, 2 veya 5'in katı olan ilk yuvarlak sayı
function niceMax(max: number) {
  if (max <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 5, 10].map((m) => m * pow).find((n) => n >= max)!;
}

export default function DailyViewsChart({ days }: { days: Day[] }) {
  const total = days.reduce((sum, d) => sum + d.views, 0);
  const top = niceMax(Math.max(...days.map((d) => d.views)));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Günlük Görüntülenme</CardTitle>
        <p className="text-sm text-muted-foreground">
          Son {days.length} günde {num(total)} görüntülenme
        </p>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Henüz günlük veri yok. Menünüz açıldıkça burada görünecek.
          </p>
        ) : (
          <>
            <div className="flex gap-2 pt-6">
              <div className="flex h-40 flex-col justify-between text-right text-xs tabular-nums text-muted-foreground">
                {[top, top / 2, 0].map((t) => (
                  <span key={t} className="-my-2">{num(t)}</span>
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <div className="relative flex h-40 border-b border-border">
                  <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-border/60" />
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-border/60" />
                  {days.map((d, i) => (
                    <div
                      key={d.date.getTime()}
                      tabIndex={0}
                      role="img"
                      aria-label={`${dayLabel(d.date)}: ${num(d.views)} görüntülenme`}
                      className="group relative flex h-full flex-1 items-end justify-center px-px outline-none"
                    >
                      <div
                        className="w-full max-w-6 rounded-t bg-blue-600 group-hover:opacity-80 group-focus:opacity-80 dark:bg-blue-500"
                        style={{ height: `${(d.views / top) * 100}%`, minHeight: d.views > 0 ? 2 : 0 }}
                      />
                      <div
                        className={`pointer-events-none absolute -top-6 z-10 hidden whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md group-hover:block group-focus:block ${
                          i < 4 ? "left-0" : i >= days.length - 4 ? "right-0" : ""
                        }`}
                      >
                        <strong>{num(d.views)}</strong> · {dayLabel(d.date)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                  {[days[0], days[Math.floor(days.length / 2)], days[days.length - 1]].map((d) => (
                    <span key={d.date.getTime()}>{dayLabel(d.date)}</span>
                  ))}
                </div>
              </div>
            </div>

            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-muted-foreground">Tablo olarak göster</summary>
              <table className="mt-2 w-full max-w-xs">
                <tbody>
                  {[...days].reverse().map((d) => (
                    <tr key={d.date.getTime()} className="border-b border-border/60">
                      <td className="py-1">{dayLabel(d.date)}</td>
                      <td className="py-1 text-right tabular-nums">{num(d.views)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  );
}
