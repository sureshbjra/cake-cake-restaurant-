import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { createSession, hashPassword, verifyPassword } from "@/server/auth";
import { jsonError, requireAdmin } from "@/server/guard";

const schema = z.object({ current: z.string().min(1).max(200), next: z.string().min(10, "Use at least 10 characters").max(200) });

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the form");
  const rows = await query<{ password_hash: string }>("SELECT password_hash FROM admins WHERE id = $1", [g.admin.id]);
  if (!rows[0] || !(await verifyPassword(parsed.data.current, rows[0].password_hash))) {
    return jsonError("Your current password is not right", 403);
  }
  await query("UPDATE admins SET password_hash = $2 WHERE id = $1", [g.admin.id, await hashPassword(parsed.data.next)]);
  // Sign out every other phone or computer, then give this one a fresh session.
  await query("DELETE FROM admin_sessions WHERE admin_id = $1", [g.admin.id]);
  await createSession(g.admin.id);
  return NextResponse.json({ ok: true });
}
