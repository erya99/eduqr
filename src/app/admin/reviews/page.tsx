import { PrismaClient } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ReviewList from "@/components/admin/ReviewList";

const prisma = new PrismaClient();

export default async function ReviewsPage() {
  const user = await currentUser();
  if (!user) return redirect("/sign-in");

  const restaurant = await prisma.restaurant.findFirst({
    where: { userId: user.id },
    include: {
      reviews: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!restaurant) return <div>Restoran bulunamadı.</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Müşteri Değerlendirmeleri</h2>
        <p className="text-muted-foreground">
          Müşterilerinizden gelen gizli geri bildirimler.
        </p>
      </div>

      <ReviewList reviews={restaurant.reviews} />
    </div>
  );
}
