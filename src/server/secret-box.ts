import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

/**
 * Encrypts secrets kept in the database (like the Google client secret) with AES-256-GCM.
 * The key comes from APP_SECRET, or the server's SETUP_TOKEN when APP_SECRET isn't set,
 * so a copy of the database alone can't reveal the secret.
 */
let cached: Buffer | null = null;
function key(): Buffer {
  if (cached) return cached;
  const base = process.env.APP_SECRET || process.env.SETUP_TOKEN;
  if (!base || base.length < 16) throw new Error("APP_SECRET (or SETUP_TOKEN) must be set to store secrets");
  cached = scryptSync(base, "cakeandcake-secret-box-v1", 32);
  return cached;
}

export function canEncrypt(): boolean {
  try {
    key();
    return true;
  } catch {
    return false;
  }
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${data.toString("base64url")}`;
}

export function decryptSecret(box: string): string | null {
  try {
    const [v, iv, tag, data] = box.split(".");
    if (v !== "v1" || !iv || !tag || !data) return null;
    const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
