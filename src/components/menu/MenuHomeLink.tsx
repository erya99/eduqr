"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { barItemClass } from "./barItem";

/** Yeni Nesil tasarım bu olayı dinler ve açılış ekranından menüye geçer */
export const OPEN_MENU_EVENT = "eduqr:open-menu";

export default function MenuHomeLink({ slug }: { slug: string }) {
  return (
    <Link
      href={`/${slug}`}
      onClick={() => window.dispatchEvent(new Event(OPEN_MENU_EVENT))}
      className={barItemClass}
    >
      <BookOpen size={22} />
      Menü
    </Link>
  );
}
