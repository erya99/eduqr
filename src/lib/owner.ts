import "server-only";
import { PrismaClient } from "@prisma/client";
import { currentUser } from "@/lib/auth";

const prisma = new PrismaClient();

// Oturumdaki kullanıcının kendi restoranı. İstemciden gelen restaurantId'ye güvenilmez;
// panel işlemleri her zaman bu restoranla sınırlandırılır.
export async function requireOwnRestaurant() {
  const user = await currentUser();
  if (!user) throw new Error("Yetkisiz işlem");
  const restaurant = await prisma.restaurant.findFirst({ where: { userId: user.id } });
  if (!restaurant) throw new Error("Restoran bulunamadı");
  return restaurant;
}
