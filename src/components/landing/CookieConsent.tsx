"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

// Sitede yalnızca zorunlu çerezler kullanıldığı için rıza değil, bilgilendirme gösterilir.
// Analitik/pazarlama çerezi eklenirse bu bileşen "Kabul Et / Reddet" seçenekli hale getirilmelidir.
const KEY = "cookieNotice_v2";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) {
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // depolama erişilemezse bildirimi göstermeyiz
    }
  }, []);

  const close = () => {
    try {
      localStorage.setItem(KEY, new Date().toISOString());
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 md:left-auto md:right-4 md:bottom-4 z-[100] md:w-[380px]">
      <div className="bg-white/95 backdrop-blur-md border border-gray-200 shadow-xl rounded-2xl p-4 dark:bg-[#0F1C36]/95 dark:border-white/10">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex-shrink-0 text-blue-600 dark:text-blue-400">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed mb-3">
              Bu sitede yalnızca oturum ve güvenlik için <strong>zorunlu çerezler</strong> kullanılır; analitik veya
              reklam çerezi kullanılmaz.{" "}
              <Link href="/legal/cookies" className="text-blue-600 dark:text-blue-400 underline">
                Çerez Politikası
              </Link>
            </p>
            <button
              onClick={close}
              className="w-full bg-[#0F1C36] dark:bg-white dark:text-[#0F1C36] text-white text-sm font-medium py-2 px-4 rounded-xl hover:opacity-90 transition-opacity"
            >
              Anladım
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
