import { readFile, stat } from "fs/promises";
import path from "path";
import { MIME, safeUploadPath } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const full = safeUploadPath(parts);
  const type = full ? MIME[path.extname(full).toLowerCase()] : undefined;
  if (!full || !type) return new Response("Not found", { status: 404 });

  try {
    const s = await stat(full);
    if (!s.isFile()) return new Response("Not found", { status: 404 });
    const body = await readFile(full);
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(s.size),
        // Dosya adları benzersiz ve değişmez olduğu için uzun süre önbelleklenebilir
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        ...(type === "image/svg+xml" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
