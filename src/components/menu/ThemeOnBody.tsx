"use client";

import { useEffect } from "react";

// Alttan açılan pencereler body'ye eklenir; menü rengi orada da geçerli olsun
export default function ThemeOnBody({ theme }: { theme: string }) {
  useEffect(() => {
    document.body.dataset.theme = theme;
    return () => {
      delete document.body.dataset.theme;
    };
  }, [theme]);

  return null;
}
