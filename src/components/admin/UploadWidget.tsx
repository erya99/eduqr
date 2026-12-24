"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

// Eski CldUploadWidget ile aynı kullanım: <UploadWidget onSuccess={fn}>{({ open }) => ...}</UploadWidget>
// onSuccess'e { info: { secure_url } } döner, böylece formlardaki handleUpload fonksiyonları değişmeden çalışır.

type Result = { info: { secure_url: string } };

interface Props {
  onSuccess: (result: Result) => void;
  children: (args: { open: () => void; isUploading: boolean }) => React.ReactNode;
  uploadPreset?: string; // eski API ile uyum için, kullanılmıyor
}

const MAX_SIDE = 2000; // px
const TARGET_BYTES = 900 * 1024; // nginx varsayılan 1 MB sınırının altında kal

// Görseli tarayıcıda küçültüp WebP'ye çevirir. Konum (EXIF/GPS) gibi meta veriler de bu sırada silinir.
async function compress(file: File): Promise<Blob> {
  if (file.type === "image/gif" && file.size <= TARGET_BYTES) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  let w = Math.round(bitmap.width * scale);
  let h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;

  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    const quality = Math.max(0.5, 0.86 - attempt * 0.08);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
    if (blob && blob.size <= TARGET_BYTES) return blob;
    w = Math.round(w * 0.8);
    h = Math.round(h * 0.8);
  }
  throw new Error("Görsel küçültülemedi");
}

export default function UploadWidget({ onSuccess, children }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Lütfen bir görsel dosyası seçin.");
      return;
    }
    setIsUploading(true);
    const t = toast.loading("Görsel yükleniyor...");
    try {
      let blob: Blob;
      try {
        blob = await compress(file);
      } catch {
        // Tarayıcı bu formatı açamıyorsa (ör. HEIC) küçükse olduğu gibi gönder
        if (file.size > TARGET_BYTES) throw new Error("Bu görsel formatı desteklenmiyor. Lütfen JPG veya PNG yükleyin.");
        blob = file;
      }
      const fd = new FormData();
      fd.append("file", blob, file.name.replace(/\.[^.]+$/, "") + (blob.type === "image/gif" ? ".gif" : ".webp"));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "Yükleme başarısız");
      onSuccess({ info: { secure_url: data.url } });
      toast.success("Görsel yüklendi", { id: t });
    } catch (e: any) {
      toast.error(e?.message || "Yükleme başarısız", { id: t });
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      {children({ open: () => !isUploading && inputRef.current?.click(), isUploading })}
    </>
  );
}
