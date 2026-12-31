import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { slugify } from "@/server/item-schema";
import { jsonError, requireAdmin } from "@/server/guard";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  group: z.enum(["juice-bar", "restaurant"]),
  description: z.string().trim().max(200).default(""),
});

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the form");
  const base = slugify(parsed.data.name);
  let slug = base;
  for (let i = 2; (await query("SELECT 1 FROM categories WHERE slug = $1", [slug])).length; i++) slug = `${base}-${i}`;
  const s = await query<{ s: number | null }>("SELECT max(sort) AS s FROM categories");
  const rows = await query<{ id: number }>(
    "INSERT INTO categories (slug, name, grp, description, sort) VALUES ($1,$2,$3,$4,$5) RETURNING id",
    [slug, parsed.data.name, parsed.data.group, parsed.data.description, (s[0]?.s ?? 0) + 10]
  );
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
