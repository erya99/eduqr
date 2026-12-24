"use client";

import Link from "next/link";
import { useCenterActive } from "./useCenterActive";

interface CategoryTabsProps {
  slug: string;
  categories: { id: string; name: string }[];
  activeId: string;
}

/** Klasik tasarımda üstte sabit duran kategori çubuğu */
export default function CategoryTabs({ slug, categories, activeId }: CategoryTabsProps) {
  const barRef = useCenterActive<HTMLElement>(activeId);

  return (
    <nav
      ref={barRef}
      aria-label="Kategoriler"
      className="sticky top-0 z-30 flex gap-2 overflow-x-auto px-4 py-3 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((category) => {
        const isActive = category.id === activeId;
        return (
          <Link
            key={category.id}
            href={`/${slug}?cat=${category.id}`}
            aria-current={isActive ? "page" : undefined}
            className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap ${
              isActive
                ? "bg-[var(--brand-primary)] text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            {category.name}
          </Link>
        );
      })}
    </nav>
  );
}
