"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ListChecks,
  Settings,
  CreditCard,
  Gift,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard },
  { href: "/admin/products", label: "Ürünler", icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Kategoriler", icon: ListChecks },
  { href: "/admin/marketing", label: "Kampanyalar (Çark)", icon: Gift },
  { href: "/admin/reviews", label: "Değerlendirmeler", icon: MessageSquare },
  { href: "/admin/subscription", label: "Abonelik", icon: CreditCard },
  { href: "/admin/settings", label: "Ayarlar", icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
      {LINKS.map(({ href, label, icon: Icon }) => {
        // "/admin" her sayfanın başında geçtiği için yalnız birebir eşleşir
        const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 font-semibold text-foreground"
                : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
            )}
          >
            <Icon className="mr-3 h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
