import { NextResponse, type NextRequest } from "next/server";
import { getAdmin, type AdminUser } from "@/server/auth";

/** Simple in-memory fixed-window rate limiter (single Node process). */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return true;
  }
  b.count++;
  return b.count <= max;
}
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

export function clientIp(req: NextRequest | Request): string {
  const h = req.headers;
  return (
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

/** Rejects cross-site requests to mutating endpoints. */
export function sameOrigin(req: NextRequest | Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Every current browser sends Origin on POST/PATCH/DELETE. Without it, only
    // accept a request the browser itself marks as same-origin.
    return req.headers.get("sec-fetch-site") === "same-origin";
  }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const jsonError = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

/** For /api/admin/* handlers: returns the admin or an error response. */
export async function requireAdmin(
  req: NextRequest | Request,
  opts: { mutating?: boolean } = {}
): Promise<{ admin: AdminUser } | { response: NextResponse }> {
  if (opts.mutating && !sameOrigin(req)) return { response: jsonError("Bad origin", 403) };
  const admin = await getAdmin();
  if (!admin) return { response: jsonError("Please sign in again", 401) };
  return { admin };
}
