import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { jsonError, requireAdmin } from "@/server/guard";
import { uploadDir } from "@/server/uploads";
import { slugify } from "@/server/item-schema";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return jsonError("Choose a photo");
  if (file.size > MAX_BYTES) return jsonError("Photo is too big (max 5 MB)");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return jsonError("Use a JPG, PNG or WebP photo");
  const hint = slugify(String(form?.get("name") ?? "photo")).slice(0, 40);
  const name = `${hint}-${randomBytes(4).toString("hex")}.webp`;
  let out: Buffer;
  try {
    out = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1000, 1000, { fit: "cover", position: sharp.strategy.attention })
      .webp({ quality: 78 })
      .toBuffer();
  } catch {
    return jsonError("That file doesn't look like a photo");
  }
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), out);
  return NextResponse.json({ url: `/media/${name}` }, { status: 201 });
}
