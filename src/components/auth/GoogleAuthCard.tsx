"use client";

import { useState } from "react";
import Link from "next/link";

const a = "text-blue-600 underline underline-offset-2";

const ERRORS: Record<string, string> = {
  cancelled: "Google girişi iptal edildi.",
  state: "Oturum süresi doldu, lütfen tekrar deneyin.",
  token: "Google ile doğrulama yapılamadı, lütfen tekrar deneyin.",
  email: "Google hesabınızın e-posta adresi doğrulanmamış.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function GoogleAuthCard({
  mode,
  next,
  error,
}: {
  mode: "signin" | "signup";
  next?: string;
  error?: string;
}) {
  const [accepted, setAccepted] = useState(false);
  const isSignup = mode === "signup";
  const canContinue = !isSignup || accepted;

  // Düz bağlantı: Google'a ait hiçbir script sayfaya yüklenmez, yalnızca tıklayınca yönlendirilir.
  const params = new URLSearchParams();
  if (next) params.set("next", next);
  if (isSignup && accepted) params.set("terms", "1");
  const href = `/api/auth/google${params.toString() ? `?${params}` : ""}`;

  return (
    <div className="w-full max-w-[420px] bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5 text-sm text-gray-700">
      <div className="text-center space-y-1">
        <Link href="/" className="text-2xl font-bold text-[#0F1C36]">EduQR</Link>
        <h1 className="text-lg font-semibold text-gray-900">{isSignup ? "Hesap oluştur" : "Giriş yap"}</h1>
        <p className="text-gray-500">{isSignup ? "Google hesabınızla saniyeler içinde başlayın." : "Google hesabınızla devam edin."}</p>
      </div>

      {error && ERRORS[error] && (
        <p className="bg-red-50 border border-red-100 text-red-700 rounded-xl px-3 py-2">{ERRORS[error]}</p>
      )}

      {/* Aydınlatma: onay değil, bilgilendirme (KVKK m.10, Kurul İlke Kararı 2026/347) */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 leading-relaxed">
        <p className="font-semibold text-gray-900 mb-1">Kişisel verileriniz hakkında</p>
        <p>
          Google ile devam ettiğinizde Google&apos;ın sayfasına yönlendirilirsiniz; Google bu işlemi kendi gizlilik
          politikası kapsamında, kendi veri sorumlusu sıfatıyla yürütür. Google&apos;dan yalnızca ad-soyad ve e-posta
          adresiniz alınır ve Türkiye&apos;deki sunucularımızda saklanır. Ayrıntılar için{" "}
          <Link href="/legal/kvkk" target="_blank" className={a}>KVKK Aydınlatma Metni</Link>&apos;ni okuyabilirsiniz.
        </p>
      </div>

      {isSignup && (
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-blue-600 shrink-0"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span className="leading-relaxed">
            <Link href="/legal/terms" target="_blank" className={a}>Kullanım Koşulları ve Üyelik Sözleşmesi</Link>
            &apos;ni okudum ve kabul ediyorum. <span className="text-red-600">*</span>
          </span>
        </label>
      )}

      <a
        href={canContinue ? href : undefined}
        aria-disabled={!canContinue}
        className={`flex items-center justify-center gap-3 w-full h-12 rounded-xl border font-medium transition ${
          canContinue
            ? "border-gray-300 bg-white text-gray-800 hover:bg-gray-50 shadow-sm"
            : "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
        }`}
      >
        <GoogleIcon />
        Google ile devam et
      </a>

      <p className="text-center text-gray-500">
        {isSignup ? (
          <>Zaten hesabınız var mı? <Link href="/sign-in" className={a}>Giriş yapın</Link></>
        ) : (
          <>Hesabınız yok mu? <Link href="/sign-up" className={a}>Kayıt olun</Link></>
        )}
      </p>
    </div>
  );
}
