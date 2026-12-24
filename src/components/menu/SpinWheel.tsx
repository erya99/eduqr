"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, PartyPopper, Lock } from "lucide-react";
import { spinWheel } from "@/actions/wheel-actions";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import { formatDate } from "@/lib/dates";

const WHEEL_COLORS = [
  "#F59E0B", "#EC4899", "#8B5CF6", "#3B82F6", 
  "#10B981", "#EF4444", "#06B6D4", "#6366F1",
];

interface WheelItem {
  id: string;
  label: string;
  percentage: number;
  color?: string | null;
}

interface SpinWheelProps {
  restaurantId: string;
  items: WheelItem[];
  initialOpen?: boolean;
  onClose?: () => void;
}

// 24 Saatlik Süre (Milisaniye cinsinden)
// 24 saat * 60 dakika * 60 saniye * 1000 milisaniye
const COOLDOWN_TIME = 24 * 60 * 60 * 1000; 

// Son çevirme ve kazanılan kupon, restoran başına cihazda saklanır
type SavedSpin = { at: number; code: string; label: string; expiresAt: number };
const storageKey = (restaurantId: string) => `wheel_spin_v2_${restaurantId}`;

function readSpin(restaurantId: string): SavedSpin | null {
  try {
    return JSON.parse(localStorage.getItem(storageKey(restaurantId)) || "null");
  } catch {
    return null;
  }
}

export default function SpinWheel({ restaurantId, items, initialOpen = false, onClose }: SpinWheelProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [coupon, setCoupon] = useState<SavedSpin | null>(null);
  const [hasSpun, setHasSpun] = useState(false);
  const [remainingTime, setRemainingTime] = useState<string>("");

  useEffect(() => {
    // Sayfa yüklendiğinde son çevirme zamanını kontrol et
    const saved = readSpin(restaurantId);

    if (saved) {
      const timeDiff = Date.now() - saved.at;
      if (saved.expiresAt > Date.now()) setCoupon(saved);
      
      // Eğer 24 saat geçmediyse "Çevirdi" olarak işaretle
      if (timeDiff < COOLDOWN_TIME) {
        setHasSpun(true);
        
        // Kalan süreyi hesapla (kullanıcıya göstermek için opsiyonel)
        const left = COOLDOWN_TIME - timeDiff;
        const hours = Math.floor(left / (1000 * 60 * 60));
        const minutes = Math.floor((left % (1000 * 60 * 60)) / (1000 * 60));
        setRemainingTime(`${hours} sa ${minutes} dk`);
      } else {
        // 24 saat geçtiyse kilidi aç (ve eski kaydı temizleyebiliriz veya üzerine yazarız)
        setHasSpun(false);
      }
    }
  }, [restaurantId]);

  useEffect(() => {
    if (initialOpen) setIsOpen(true);
  }, [initialOpen]);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleSpin = async () => {
    if (isSpinning || hasSpun) return;

    setIsSpinning(true);

    let won: Awaited<ReturnType<typeof spinWheel>> = { status: "unavailable" };
    try {
      won = await spinWheel(restaurantId);
    } catch (error) {
      console.error("Çark çevrilemedi", error);
    }
    const itemIndex = won.status === "won" ? items.findIndex((i) => i.id === won.itemId) : -1;
    if (won.status !== "won" || itemIndex === -1) {
      setIsSpinning(false);
      toast.error(
        won.status === "cooldown" ? "Çarkı 24 saatte bir çevirebilirsiniz. Daha sonra tekrar deneyin."
        : won.status === "soldout" ? "Bugünkü kuponlar tükendi. Yarın tekrar deneyin."
        : "Çark şu an çevrilemiyor. Sayfayı yenileyip tekrar deneyin."
      );
      return;
    }

    // Animasyon bitmeden sayfa kapansa da kupon kaybolmasın
    const { code, label, expiresAt } = won;
    const saved: SavedSpin = { at: Date.now(), code, label, expiresAt };
    localStorage.setItem(storageKey(restaurantId), JSON.stringify(saved));

    const sliceAngle = 360 / items.length;
    const spinCount = 5;
    const targetRotation = rotation + (spinCount * 360) + (360 - (itemIndex * sliceAngle)) - (sliceAngle / 2);

    setRotation(targetRotation);

    setTimeout(() => {
      setCoupon(saved);
      setIsSpinning(false);
      setHasSpun(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 5000);
  };

  if (items.length === 0) return null;

  // Çevirme hakkı ve geçerli kuponu yoksa butonu gizle
  if (hasSpun && !coupon && !isOpen) return null;

  const sliceAngle = 360 / items.length;
  const gradientString = `conic-gradient(${items
    .map(
      (_, i) =>
        `${WHEEL_COLORS[i % WHEEL_COLORS.length]} ${i * sliceAngle}deg ${(i + 1) * sliceAngle}deg`
    )
    .join(", ")})`;

  return (
    <>
      {/* 1. Tetikleyici Buton */}
      {!isOpen && !initialOpen && (
        <motion.button
          onClick={() => setIsOpen(true)}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          className="fixed bottom-24 right-4 z-40 bg-gradient-to-r from-pink-500 to-purple-600 p-4 rounded-full shadow-2xl text-white cursor-pointer group"
        >
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
          >
            <Gift size={32} strokeWidth={1.5} />
          </motion.div>
          {!hasSpun && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white animate-bounce">
              1
            </span>
          )}
        </motion.button>
      )}

      {/* 2. Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={!isSpinning ? handleClose : undefined}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl overflow-hidden text-center z-10"
            >
              {!isSpinning && (
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors z-20"
                >
                  <X size={24} />
                </button>
              )}

              <div className="mb-8">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                  Şansını Dene!
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Çarkı çevir, sürpriz hediyeyi kap.
                </p>
              </div>

              {/* Çark Alanı */}
              <div className="relative w-72 h-72 mx-auto mb-8">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                   <div className="w-8 h-8 bg-white border-4 border-gray-800 rotate-45 transform translate-y-2 rounded-sm shadow-lg"></div>
                </div>

                <motion.div
                  className={`w-full h-full rounded-full relative border-[8px] border-white dark:border-gray-800 shadow-[0_0_20px_rgba(0,0,0,0.2)] ${hasSpun ? 'opacity-50 grayscale' : ''}`}
                  style={{ background: gradientString }}
                  animate={{ rotate: rotation }}
                  transition={{ duration: 5, ease: "circOut" }}
                >
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="absolute top-0 left-1/2 w-1 h-[50%] origin-bottom"
                      style={{
                        transform: `translateX(-50%) rotate(${
                          index * sliceAngle + sliceAngle / 2
                        }deg)`,
                      }}
                    >
                      <div className="pt-4 text-center">
                         <span 
                            className="block text-white font-bold text-xs uppercase tracking-wider drop-shadow-md" 
                            style={{ 
                                writingMode: 'vertical-rl',
                                textOrientation: 'mixed',
                                transform: 'rotate(180deg)',
                                maxHeight: '100px'
                            }}
                        >
                            {item.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </motion.div>
                
                {/* Orta Buton */}
                <button
                  onClick={handleSpin}
                  disabled={isSpinning || hasSpun}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center border-4 border-purple-100 z-10 active:scale-95 transition-transform disabled:opacity-80 disabled:cursor-not-allowed"
                >
                  {hasSpun ? (
                      <Lock className="text-gray-400" size={24} />
                  ) : (
                      <span className="font-bold text-purple-600 text-xs">
                        {isSpinning ? "..." : "ÇEVİR"}
                      </span>
                  )}
                </button>
              </div>

              {/* Mesaj Alanı */}
              {coupon && !isSpinning ? (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-center bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-200 dark:border-green-800"
                >
                  <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 font-bold mb-1">
                    <PartyPopper size={20} />
                    <span>Tebrikler!</span>
                  </div>
                  <p className="text-gray-800 dark:text-gray-200 font-medium">
                    &quot;{coupon.label}&quot; kazandınız!
                  </p>
                  <p className="my-2 rounded-lg border-2 border-dashed border-green-400 bg-white py-2 font-mono text-2xl font-bold tracking-[0.3em] text-gray-900">
                    {coupon.code}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Bu kodu personele gösterin. Son gün: {formatDate(new Date(coupon.expiresAt))}
                  </p>
                </motion.div>
              ) : hasSpun && !isSpinning ? (
                  <div className="text-center bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">
                        Günlük şansınızı kullandınız.
                      </p>
                      {remainingTime && (
                         <p className="text-xs text-gray-400 mt-1">
                            Tekrar çevirebilmek için: {remainingTime}
                         </p>
                      )}
                  </div>
              ) : null}

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}