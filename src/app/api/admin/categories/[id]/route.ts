import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { jsonError, requireAdmin } from "@/server/guard";

const schema = z
  .object({
    name: z.string().trim().min(2).max(60),
    group: z.enum(["juice-bar", "restaurant"]),
    description: z.string().trim().max(200),
    sort: z.number().int().min(0).max(100000),
    active: z.boolean(),
  })
  .partial();

const COLS: Record<string, string> = { name: "name", group: "grp", description: "description", sort: "sort", active: "active" };

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Bad id");
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the form");
  const sets: string[] = [];
  const params: unknown[] = [id];
  for (const [k, col] of Object.entries(COLS)) {
    const v = (parsed.data as Record<string, unknown>)[k];
    if (v === undefined) continue;
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  }
  if (!sets.length) return jsonError("Nothing to change");
  const rows = await query(`UPDATE categories SET ${sets.join(", ")} WHERE id = $1 RETURNING id`, params);
  if (!rows.length) return jsonError("Category not found", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Bad id");
  const n = await query<{ n: string }>("SELECT count(*)::text AS n FROM menu_items WHERE category_id = $1", [id]);
  if (Number(n[0].n) > 0) return jsonError("Move or delete the items in this section first", 409);
  await query("DELETE FROM categories WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
