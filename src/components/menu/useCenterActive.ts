import { useEffect, useRef } from "react";

/** Yana kayan kategori çubuğunda seçili olanı ortada tutar. Seçili öğe aria-current taşımalı. */
export function useCenterActive<T extends HTMLElement>(activeId: string | undefined) {
  const barRef = useRef<T>(null);

  useEffect(() => {
    const bar = barRef.current;
    const active = bar?.querySelector<HTMLElement>("[aria-current]");
    if (!bar || !active) return;
    const barBox = bar.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    bar.scrollLeft += box.left - barBox.left - (barBox.width - box.width) / 2;
  }, [activeId]);

  return barRef;
}
