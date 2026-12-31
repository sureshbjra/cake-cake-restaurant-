import path from "node:path";

export function uploadDir() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads"));
}

export const UPLOAD_NAME = /^[a-z0-9-]{1,80}\.webp$/;
