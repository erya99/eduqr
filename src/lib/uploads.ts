import path from "path";

// Görsellerin sunucudaki klasörü. .env içinde UPLOAD_DIR ile değiştirilebilir.
export const UPLOAD_DIR = process.env.UPLOAD_DIR || "/home/eray/eduqr-uploads";

export const MIME: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

// URL parçalarını güvenli bir dosya yoluna çevirir; klasör dışına çıkmayı engeller.
export function safeUploadPath(parts: string[]): string | null {
  const rel = parts.join("/");
  if (!rel || rel.includes("\0")) return null;
  const full = path.resolve(UPLOAD_DIR, rel);
  if (!full.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) return null;
  return full;
}
