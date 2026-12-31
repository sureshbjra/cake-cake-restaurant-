import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { transaction } from "@/lib/db";
import { adminCount, createSession, hashPassword, safeEqual } from "@/server/auth";
import { clientIp, jsonError, rateLimit, sameOrigin } from "@/server/guard";

const schema = z.object({
  token: z.string().min(1).max(200),
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9._-]+$/, "Use letters, numbers, dot, dash or underscore"),
  password: z.string().min(10, "Use at least 10 characters").max(200),
});

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError("Bad origin", 403);
  if (!rateLimit(`setup:${clientIp(req)}`, 5, 15 * 60_000)) return jsonError("Too many tries. Wait 15 minutes.", 429);
  const expected = process.env.SETUP_TOKEN;
  if (!expected || expected.length < 12) return jsonError("Setup is not enabled on this server (SETUP_TOKEN missing).", 403);
  if ((await adminCount()) > 0) return jsonError("The owner account is already set up. Please sign in.", 409);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Please check the form");
  if (!safeEqual(parsed.data.token, expected)) return jsonError("The setup code is not right.", 403);
  const hash = await hashPassword(parsed.data.password);
  const id = await transaction(async (c) => {
    await c.query("LOCK TABLE admins IN EXCLUSIVE MODE");
    const { rows } = await c.query<{ n: string }>("SELECT count(*)::text AS n FROM admins");
    if (Number(rows[0].n) > 0) return null;
    const ins = await c.query<{ id: number }>(
      "INSERT INTO admins (username, password_hash) VALUES ($1, $2) RETURNING id",
      [parsed.data.username.toLowerCase(), hash]
    );
    return ins.rows[0].id;
  });
  if (!id) return jsonError("The owner account is already set up. Please sign in.", 409);
  await createSession(id);
  return NextResponse.json({ ok: true });
}
