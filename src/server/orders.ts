import { randomBytes } from "node:crypto";
import { query, transaction } from "@/lib/db";
import type { Order, OrderLine, OrderStatus, OrderType } from "@/lib/types";

interface OrderRow {
  id: number;
  order_no: number;
  public_code: string;
  customer_name: string;
  phone: string;
  order_type: OrderType;
  address: string;
  notes: string;
  subtotal: number;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
}

interface LineRow {
  id: number;
  order_id: number;
  item_id: number | null;
  name: string;
  option_label: string | null;
  unit_price: number;
  qty: number;
  line_total: number;
}

function mapLine(r: LineRow): OrderLine {
  return {
    id: r.id,
    itemId: r.item_id,
    name: r.name,
    optionLabel: r.option_label,
    unitPrice: r.unit_price,
    qty: r.qty,
    lineTotal: r.line_total,
  };
}

function mapOrder(r: OrderRow, lines: LineRow[]): Order {
  return {
    id: r.id,
    orderNo: r.order_no,
    publicCode: r.public_code,
    customerName: r.customer_name,
    phone: r.phone,
    orderType: r.order_type,
    address: r.address,
    notes: r.notes,
    subtotal: r.subtotal,
    status: r.status,
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
    items: lines.filter((l) => l.order_id === r.id).map(mapLine),
  };
}

const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
function newPublicCode(len = 10) {
  const bytes = randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return s;
}

export interface NewOrderInput {
  customerName: string;
  phone: string;
  orderType: OrderType;
  address: string;
  notes: string;
  customerId?: number | null;
  lines: { itemId: number; option: string | null; qty: number }[];
}

export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Creates an order. Prices always come from the database, never the browser. */
export async function createOrder(input: NewOrderInput): Promise<{ publicCode: string; orderNo: number }> {
  return transaction(async (client) => {
    const ids = [...new Set(input.lines.map((l) => l.itemId))];
    const { rows: items } = await client.query<{
      id: number;
      name: string;
      price: number;
      options: { label: string; price: number }[];
      available: boolean;
      active: boolean;
    }>(
      `SELECT i.id, i.name, i.price, i.options, i.available, c.active
       FROM menu_items i JOIN categories c ON c.id = i.category_id
       WHERE i.id = ANY($1::int[])`,
      [ids]
    );
    const byId = new Map(items.map((i) => [i.id, i]));
    const lines: { itemId: number; name: string; option: string | null; unit: number; qty: number }[] = [];
    for (const l of input.lines) {
      const it = byId.get(l.itemId);
      if (!it || !it.active) throw new OrderError("An item in your cart is no longer on the menu. Please review your cart.", 409);
      if (!it.available) throw new OrderError(`${it.name} is sold out right now. Please remove it from your cart.`, 409);
      let unit = it.price;
      let option: string | null = null;
      const opts = Array.isArray(it.options) ? it.options : [];
      if (opts.length > 0) {
        const o = opts.find((x) => x.label === l.option);
        if (!o) throw new OrderError(`Please choose a size for ${it.name}.`, 409);
        unit = o.price;
        option = o.label;
      }
      lines.push({ itemId: it.id, name: it.name, option, unit, qty: l.qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0);
    const code = newPublicCode();
    const { rows } = await client.query<{ id: number; order_no: number }>(
      `INSERT INTO orders (public_code, customer_name, phone, order_type, address, notes, subtotal, customer_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, order_no`,
      [code, input.customerName, input.phone, input.orderType, input.address, input.notes, subtotal, input.customerId ?? null]
    );
    const orderId = rows[0].id;
    for (const l of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, item_id, name, option_label, unit_price, qty, line_total)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [orderId, l.itemId, l.name, l.option, l.unit, l.qty, l.unit * l.qty]
      );
    }
    return { publicCode: code, orderNo: rows[0].order_no };
  });
}

async function loadLines(orderIds: number[]) {
  if (orderIds.length === 0) return [];
  return query<LineRow>(
    `SELECT id, order_id, item_id, name, option_label, unit_price, qty, line_total
     FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id`,
    [orderIds]
  );
}

export async function getOrderByCode(code: string): Promise<Order | null> {
  if (!/^[a-z0-9]{6,20}$/.test(code)) return null;
  const rows = await query<OrderRow>("SELECT * FROM orders WHERE public_code = $1", [code]);
  if (!rows[0]) return null;
  return mapOrder(rows[0], await loadLines([rows[0].id]));
}

export async function listOrders(opts: { status?: OrderStatus | "active" | "all"; limit?: number } = {}): Promise<Order[]> {
  const limit = Math.min(opts.limit ?? 100, 300);
  let where = "";
  const params: unknown[] = [limit];
  if (opts.status === "active") where = "WHERE status NOT IN ('completed','cancelled')";
  else if (opts.status && opts.status !== "all") {
    where = "WHERE status = $2";
    params.push(opts.status);
  }
  const rows = await query<OrderRow>(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT $1`, params);
  const lines = await loadLines(rows.map((r) => r.id));
  return rows.map((r) => mapOrder(r, lines));
}

export async function orderStats() {
  const rows = await query<{ status: string; n: string }>(
    "SELECT status, count(*)::text AS n FROM orders GROUP BY status"
  );
  const today = await query<{ n: string; total: string | null }>(
    `SELECT count(*)::text AS n, sum(subtotal)::text AS total FROM orders
     WHERE status <> 'cancelled'
       AND (created_at AT TIME ZONE 'Asia/Kolkata')::date = (now() AT TIME ZONE 'Asia/Kolkata')::date`
  );
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.status] = Number(r.n);
  return { counts, todayCount: Number(today[0]?.n ?? 0), todayTotal: Number(today[0]?.total ?? 0) };
}

export async function setOrderStatus(id: number, status: OrderStatus) {
  const rows = await query<{ id: number }>(
    "UPDATE orders SET status = $2, updated_at = now() WHERE id = $1 RETURNING id",
    [id, status]
  );
  return rows.length > 0;
}
