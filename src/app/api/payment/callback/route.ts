import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { extendSubscription, planFromAmount } from "@/lib/plans";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const merchant_oid = formData.get("merchant_oid") as string;
    const status = formData.get("status") as string;
    const total_amount = formData.get("total_amount") as string;
    const hash = formData.get("hash") as string;

    // HASH KONTROLÜ (Güvenlik için şart)
    const merchant_key = process.env.PAYTR_MERCHANT_KEY!;
    const merchant_salt = process.env.PAYTR_MERCHANT_SALT!;
    const params = merchant_oid + merchant_salt + status + total_amount;
    const computedHash = crypto
      .createHmac("sha256", merchant_key)
      .update(params)
      .digest("base64");

    if (hash !== computedHash) {
      return new NextResponse("PAYTR notification failed: bad hash", { status: 400 });
    }

    if (status === "success") {
      await prisma.$transaction(async (tx) => {
        // PayTR aynı bildirimi tekrar gönderebilir: süre yalnızca ilk bildirimde uzatılır
        const { count } = await tx.payment.updateMany({
          where: { merchantOid: merchant_oid, status: { not: "success" } },
          data: { status: "success", paidAt: new Date() }
        });

        const payment = await tx.payment.findUniqueOrThrow({
          where: { merchantOid: merchant_oid },
          include: { restaurant: true }
        });
        if (count === 0) return;

        // Yıllık ödeme 1 yıl, aylık ödeme 30 gün ekler
        const plan = planFromAmount(Number(payment.amount));
        if (!plan) throw new Error("Bilinmeyen ödeme tutarı: " + merchant_oid);

        await tx.restaurant.update({
          where: { id: payment.restaurantId },
          data: {
            isSubscribed: true,
            isActive: true, // Süresi dolduğu için kapatılan menü ödemeyle yeniden açılır
            subscriptionEnds: extendSubscription(payment.restaurant.subscriptionEnds, plan)
          }
        });
      });
    } else {
      // Ödeme başarısız (başarıyla tamamlanmış kayıt geri çevrilmez)
      await prisma.payment.updateMany({
        where: { merchantOid: merchant_oid, status: { not: "success" } },
        data: { status: "failed" }
      });
    }

    return new NextResponse("OK");
  } catch (error) {
    console.error("Payment callback error:", error);
    return new NextResponse("Error", { status: 500 });
  }
}