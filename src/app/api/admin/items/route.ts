import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db";
import { createItemSchema, slugify } from "@/server/item-schema";
import { jsonError, requireAdmin } from "@/server/guard";

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = createItemSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the form");
  const d = parsed.data;
  const options = d.options ?? [];
  const price = options.length ? Math.min(...options.map((o) => o.price)) : d.price;
  const base = slugify(d.name);
  let slug = base;
  for (let i = 2; (await query("SELECT 1 FROM menu_items WHERE slug = $1", [slug])).length; i++) slug = `${base}-${i}`;
  const sortRows = await query<{ s: number | null }>("SELECT max(sort) AS s FROM menu_items WHERE category_id = $1", [d.categoryId]);
  const rows = await query<{ id: number }>(
    `INSERT INTO menu_items (category_id, slug, name, description, diet, price, options, image_url, available, featured, sort, note)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12) RETURNING id`,
    [
      d.categoryId,
      slug,
      d.name,
      d.description ?? "",
      d.diet ?? "veg",
      price,
      JSON.stringify(options),
      d.image ?? "",
      d.available ?? true,
      d.featured ?? false,
      d.sort ?? (sortRows[0]?.s ?? 0) + 10,
      d.note ?? "",
    ]
  );
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
