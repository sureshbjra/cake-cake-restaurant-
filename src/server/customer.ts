import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import type { GoogleUser } from "@/server/google";

export const CUSTOMER_COOKIE = "cc_customer";
const DAYS = 60;
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const secureCookies = () => process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1";

export interface Customer {
  id: number;
  email: string;
  name: string;
  picture: string;
}

export async function upsertCustomer(u: GoogleUser): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO customers (google_sub, email, name, picture) VALUES ($1, $2, $3, $4)
     ON CONFLICT (google_sub) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, picture = EXCLUDED.picture, last_login = now()
     RETURNING id`,
    [u.sub, u.email, u.name, u.picture]
  );
  return rows[0].id;
}

export async function createCustomerSession(customerId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 86400_000);
  await query("INSERT INTO customer_sessions (token_hash, customer_id, expires_at) VALUES ($1, $2, $3)", [sha256(token), customerId, expires]);
  await query("DELETE FROM customer_sessions WHERE expires_at < now()");
  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, token, { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/", expires });
}

export async function getCustomer(): Promise<Customer | null> {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const rows = await query<Customer>(
    `SELECT c.id, c.email, c.name, c.picture FROM customer_sessions s JOIN customers c ON c.id = s.customer_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)]
  );
  return rows[0] ?? null;
}

export async function destroyCustomerSession() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (token) await query("DELETE FROM customer_sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(CUSTOMER_COOKIE);
}

/** Phone and address from the customer's last order, to fill checkout for them. */
export async function lastDetails(customerId: number) {
  const rows = await query<{ customer_name: string; phone: string; address: string; order_type: string }>(
    `SELECT customer_name, phone, address, order_type FROM orders WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [customerId]
  );
  return rows[0] ?? null;
}

export async function customerOrders(customerId: number) {
  return query<{ order_no: number; public_code: string; status: string; subtotal: number; created_at: string; order_type: string }>(
    `SELECT order_no, public_code, status, subtotal, created_at, order_type FROM orders WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [customerId]
  );
}
