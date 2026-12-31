import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { createSession, verifyPassword } from "@/server/auth";
import { clientIp, jsonError, rateLimit, resetRateLimit, sameOrigin } from "@/server/guard";

const schema = z.object({ username: z.string().trim().min(1).max(60), password: z.string().min(1).max(200) });

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError("Bad origin", 403);
  const key = `login:${clientIp(req)}`;
  if (!rateLimit(key, 5, 15 * 60_000)) return jsonError("Too many tries. Please wait 15 minutes.", 429);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Enter your username and password");
  const rows = await query<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM admins WHERE username = $1",
    [parsed.data.username.toLowerCase()]
  );
  const ok = rows[0] ? await verifyPassword(parsed.data.password, rows[0].password_hash) : false;
  if (!rows[0] || !ok) return jsonError("Wrong username or password", 401);
  resetRateLimit(key);
  await createSession(rows[0].id);
  return NextResponse.json({ ok: true });
}
