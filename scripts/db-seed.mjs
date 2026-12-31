// Loads data/menu-seed.json into the database. Only inserts categories and
// items whose slug is not there yet, so prices edited in the dashboard are
// never overwritten.
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const cats = JSON.parse(await readFile(new URL("../data/menu-seed.json", import.meta.url), "utf8"));
const client = new pg.Client({ connectionString: url });
await client.connect();
let newCats = 0;
let newItems = 0;
try {
  await client.query("BEGIN");
  for (const [ci, c] of cats.entries()) {
    const r = await client.query(
      `INSERT INTO categories (slug, name, grp, description, sort)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [c.slug, c.name, c.group, c.description ?? "", (ci + 1) * 10]
    );
    if (r.rowCount) newCats++;
    const { rows } = await client.query("SELECT id FROM categories WHERE slug = $1", [c.slug]);
    const catId = rows[0].id;
    for (const [ii, it] of c.items.entries()) {
      const ins = await client.query(
        `INSERT INTO menu_items (category_id, slug, name, description, diet, price, options, image_url, featured, sort, note)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11)
         ON CONFLICT (slug) DO NOTHING`,
        [
          catId,
          it.slug,
          it.name,
          it.description ?? "",
          it.diet,
          it.price,
          JSON.stringify(it.options ?? []),
          it.image ?? "",
          Boolean(it.featured),
          (ii + 1) * 10,
          it.note ?? "",
        ]
      );
      if (ins.rowCount) newItems++;
    }
  }
  await client.query("COMMIT");
  console.log(`Seed done: ${newCats} new categories, ${newItems} new items.`);
} catch (e) {
  await client.query("ROLLBACK");
  throw e;
} finally {
  await client.end();
}
