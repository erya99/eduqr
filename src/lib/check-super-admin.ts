import { currentUser } from "@/lib/auth";

// Süper yönetici Google hesaplarının e-posta adresleri
const SUPER_ADMINS = [
  "eraygumusbas7@gmail.com", 
  "esranildogan@gmail.com"
];

export async function isSuperAdmin() {
  const user = await currentUser();
  
  if (!user) return false;
  
  const email = user.emailAddresses[0].emailAddress;
  return SUPER_ADMINS.includes(email);
}