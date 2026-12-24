import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { timingSafeEqual } from "crypto";

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

// Sunucudaki cron görevi bu adresi her 15 dakikada bir çağırır.
// Yalnızca "Authorization: Bearer <CRON_SECRET>" başlığıyla gelen istekler kabul edilir.
function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") || "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // 24 saatten eski ve hâlâ işlenmemiş fatura taleplerini (TCKN/VKN, adres) kalıcı olarak sil
  const deleted = await prisma.tempInvoiceRequest.deleteMany({
    where: { createdAt: { lt: twentyFourHoursAgo } },
  });

  if (deleted.count > 0) {
    console.log(`[cleanup-invoices] ${deleted.count} eski fatura talebi silindi`);
  }

  return NextResponse.json({ deletedCount: deleted.count });
}
