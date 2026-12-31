import path from "node:path";

export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
}

export const UPLOAD_NAME = /^[a-z0-9-]{1,80}\.webp$/;
