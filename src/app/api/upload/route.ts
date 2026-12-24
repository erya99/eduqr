import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { UPLOAD_DIR } from "@/lib/uploads";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["jpeg", "png", "webp", "gif", "heif", "avif"];

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısınız." }, { status: 401 });

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (!file) return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Dosya çok büyük (en fazla 5 MB)." }, { status: 413 });

  const input = Buffer.from(await file.arrayBuffer());

  // Uzantıya değil dosyanın içeriğine bakarak doğrula
  let meta;
  try {
    meta = await sharp(input, { animated: true }).metadata();
  } catch {
    return NextResponse.json({ error: "Geçerli bir görsel değil." }, { status: 400 });
  }
  if (!meta.format || !ALLOWED.includes(meta.format)) {
    return NextResponse.json({ error: "Desteklenmeyen görsel türü." }, { status: 400 });
  }

  // Yeniden kodla: zararlı içerik ve EXIF/GPS gibi meta veriler temizlenir
  const isGif = meta.format === "gif";
  const out = isGif
    ? await sharp(input, { animated: true }).gif().toBuffer()
    : await sharp(input)
        .rotate()
        .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();

  const now = new Date();
  const dir = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const name = `${randomUUID()}.${isGif ? "gif" : "webp"}`;
  await mkdir(path.join(UPLOAD_DIR, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, dir, name), out);

  return NextResponse.json({ url: `/uploads/${dir}/${name}` });
}
