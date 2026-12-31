import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db";
import { patchItemSchema } from "@/server/item-schema";
import { jsonError, requireAdmin } from "@/server/guard";

const COLS: Record<string, string> = {
  categoryId: "category_id",
  name: "name",
  description: "description",
  diet: "diet",
  price: "price",
  image: "image_url",
  available: "available",
  featured: "featured",
  sort: "sort",
  note: "note",
};

async function idFrom(ctx: RouteContext<"/api/admin/items/[id]">) {
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/admin/items/[id]">) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const id = await idFrom(ctx);
  if (!id) return jsonError("Bad id");
  const parsed = patchItemSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the form");
  const d = { ...parsed.data };
  const sets: string[] = [];
  const params: unknown[] = [id];
  if (d.options !== undefined) {
    params.push(JSON.stringify(d.options));
    sets.push(`options = $${params.length}::jsonb`);
    if (d.options.length) d.price = Math.min(...d.options.map((o) => o.price));
  }
  for (const [k, col] of Object.entries(COLS)) {
    const v = (d as Record<string, unknown>)[k];
    if (v === undefined) continue;
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  }
  if (!sets.length) return jsonError("Nothing to change");
  const rows = await query(`UPDATE menu_items SET ${sets.join(", ")}, updated_at = now() WHERE id = $1 RETURNING id`, params);
  if (!rows.length) return jsonError("Item not found", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/admin/items/[id]">) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const id = await idFrom(ctx);
  if (!id) return jsonError("Bad id");
  const rows = await query("DELETE FROM menu_items WHERE id = $1 RETURNING id", [id]);
  if (!rows.length) return jsonError("Item not found", 404);
  return NextResponse.json({ ok: true });
}
