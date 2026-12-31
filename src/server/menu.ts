import { query } from "@/lib/db";
import type { Diet, MenuCategory, MenuGroup, MenuItem, MenuOption } from "@/lib/types";

interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  grp: MenuGroup;
  description: string;
  sort: number;
  active: boolean;
}

interface ItemRow {
  id: number;
  category_id: number;
  slug: string;
  name: string;
  description: string;
  diet: Diet;
  price: number;
  options: MenuOption[];
  image_url: string;
  available: boolean;
  featured: boolean;
  sort: number;
  note: string;
}

export function mapItem(r: ItemRow): MenuItem {
  return {
    id: r.id,
    categoryId: r.category_id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    diet: r.diet,
    price: r.price,
    options: Array.isArray(r.options) ? r.options : [],
    image: r.image_url,
    available: r.available,
    featured: r.featured,
    sort: r.sort,
    note: r.note,
  };
}

/** The whole menu, categories in order with their items. */
export async function getMenu(opts: { includeHidden?: boolean } = {}): Promise<MenuCategory[]> {
  const cats = await query<CategoryRow>(
    `SELECT id, slug, name, grp, description, sort, active FROM categories
     ${opts.includeHidden ? "" : "WHERE active"} ORDER BY sort, id`
  );
  const items = await query<ItemRow>(
    `SELECT id, category_id, slug, name, description, diet, price, options, image_url,
            available, featured, sort, note
     FROM menu_items ORDER BY sort, id`
  );
  const byCat = new Map<number, MenuItem[]>();
  for (const r of items) {
    const list = byCat.get(r.category_id) ?? [];
    list.push(mapItem(r));
    byCat.set(r.category_id, list);
  }
  return cats.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    group: c.grp,
    description: c.description,
    sort: c.sort,
    active: c.active,
    items: byCat.get(c.id) ?? [],
  }));
}

export async function getFeatured(limit = 12): Promise<(MenuItem & { categoryName: string })[]> {
  const rows = await query<ItemRow & { category_name: string }>(
    `SELECT i.id, i.category_id, i.slug, i.name, i.description, i.diet, i.price, i.options,
            i.image_url, i.available, i.featured, i.sort, i.note, c.name AS category_name
     FROM menu_items i JOIN categories c ON c.id = i.category_id
     WHERE i.featured AND c.active
     ORDER BY c.sort, i.sort LIMIT $1`,
    [limit]
  );
  return rows.map((r) => ({ ...mapItem(r), categoryName: r.category_name }));
}
