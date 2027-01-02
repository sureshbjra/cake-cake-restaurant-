import { createECDH, createPrivateKey, createPublicKey, generateKeyPairSync, hkdfSync, randomBytes, sign, createCipheriv, type JsonWebKey } from "node:crypto";
import { query } from "@/lib/db";
import { canEncrypt, decryptSecret, encryptSecret } from "@/server/secret-box";

/**
 * Web Push (RFC 8030/8291/8292) with no extra package: the server signs with its own VAPID key
 * (made on first use, kept in the settings table, private half encrypted) and encrypts each
 * message for the browser that subscribed.
 */

const b64u = (b: Buffer | Uint8Array) => Buffer.from(b).toString("base64url");
const fromB64u = (s: string) => Buffer.from(s, "base64url");

type VapidRow = { publicKey: string; privateBox: string };
let cache: { publicKey: string; privateJwk: JsonWebKey } | null = null;

async function loadVapid(): Promise<{ publicKey: string; privateJwk: JsonWebKey } | null> {
  if (cache) return cache;
  const rows = await query<{ value: VapidRow }>(`SELECT value FROM settings WHERE key = 'vapid'`);
  const row = rows[0]?.value;
  if (row?.publicKey && row.privateBox) {
    const jwk = decryptSecret(row.privateBox);
    if (jwk) {
      cache = { publicKey: row.publicKey, privateJwk: JSON.parse(jwk) };
      return cache;
    }
  }
  if (!canEncrypt()) return null;
  // First use (or the old key can't be unlocked): make a new key. Old subscriptions no longer work.
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pub = publicKey.export({ format: "jwk" }) as JsonWebKey;
  const raw = Buffer.concat([Buffer.from([4]), fromB64u(pub.x!), fromB64u(pub.y!)]);
  const privateJwk = privateKey.export({ format: "jwk" }) as JsonWebKey;
  const value: VapidRow = { publicKey: b64u(raw), privateBox: encryptSecret(JSON.stringify(privateJwk)) };
  await query(`DELETE FROM push_subscriptions`);
  await query(
    `INSERT INTO settings (key, value) VALUES ('vapid', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(value)]
  );
  cache = { publicKey: value.publicKey, privateJwk };
  return cache;
}

export async function vapidPublicKey() {
  return (await loadVapid())?.publicKey ?? null;
}

function vapidHeader(endpoint: string, v: { publicKey: string; privateJwk: JsonWebKey }, subject: string) {
  const aud = new URL(endpoint).origin;
  const head = b64u(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(Buffer.from(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = createPrivateKey({ key: v.privateJwk, format: "jwk" });
  const sig = sign("sha256", Buffer.from(`${head}.${body}`), { key, dsaEncoding: "ieee-p1363" });
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.publicKey}`;
}

/** aes128gcm body for one browser (RFC 8291). */
export function encryptPayload(payload: Buffer, p256dh: string, auth: string) {
  const uaPublic = fromB64u(p256dh);
  const authSecret = fromB64u(auth);
  createPublicKey({ key: { kty: "EC", crv: "P-256", x: b64u(uaPublic.subarray(1, 33)), y: b64u(uaPublic.subarray(33, 65)) }, format: "jwk" }); // throws on a bad key
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  const asPublic = ecdh.getPublicKey();
  const shared = ecdh.computeSecret(uaPublic);
  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0"), uaPublic, asPublic]);
  const ikm = Buffer.from(hkdfSync("sha256", shared, authSecret, keyInfo, 32));
  const salt = randomBytes(16);
  const cek = Buffer.from(hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12));
  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  const enc = Buffer.concat([cipher.update(Buffer.concat([payload, Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(4096, 16);
  header.writeUInt8(65, 20);
  return Buffer.concat([header, asPublic, enc]);
}

type Sub = { id: number; endpoint: string; p256dh: string; auth: string };

async function sendOne(sub: Sub, payload: object, subject: string) {
  const v = await loadVapid();
  if (!v) return false;
  try {
    const res = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        TTL: "3600",
        Urgency: "high",
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        Authorization: vapidHeader(sub.endpoint, v, subject.startsWith("https://") ? subject : "mailto:orders@localhost"),
      },
      body: encryptPayload(Buffer.from(JSON.stringify(payload)), sub.p256dh, sub.auth),
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404 || res.status === 410) {
      await query(`DELETE FROM push_subscriptions WHERE id = $1`, [sub.id]);
      return false;
    }
    if (!res.ok) {
      console.error("push failed", res.status, (await res.text().catch(() => "")).slice(0, 200));
      return false;
    }
    await query(`UPDATE push_subscriptions SET last_ok = now() WHERE id = $1`, [sub.id]);
    return true;
  } catch (e) {
    console.error("push error", (e as Error).message);
    return false;
  }
}

export async function saveSubscription(adminId: number, s: { endpoint: string; p256dh: string; auth: string; userAgent: string }) {
  await query(
    `INSERT INTO push_subscriptions (admin_id, endpoint, p256dh, auth, user_agent) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (endpoint) DO UPDATE SET admin_id = EXCLUDED.admin_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, user_agent = EXCLUDED.user_agent`,
    [adminId, s.endpoint, s.p256dh, s.auth, s.userAgent.slice(0, 200)]
  );
}
export async function removeSubscription(endpoint: string) {
  await query(`DELETE FROM push_subscriptions WHERE endpoint = $1`, [endpoint]);
}

export async function pushToAll(payload: object, subject: string, adminId?: number) {
  const subs = await query<Sub>(
    `SELECT id, endpoint, p256dh, auth FROM push_subscriptions ${adminId ? "WHERE admin_id = $1" : ""}`,
    adminId ? [adminId] : []
  );
  const ok = await Promise.all(subs.map((s) => sendOne(s, payload, subject)));
  return { sent: ok.filter(Boolean).length, total: subs.length };
}

/** Called after a customer places an order. */
export async function notifyNewOrder(publicCode: string, subject: string) {
  const rows = await query<{ id: number; order_no: number; customer_name: string; order_type: string; subtotal: number; n: string }>(
    `SELECT o.id, o.order_no, o.customer_name, o.order_type, o.subtotal,
            (SELECT COALESCE(SUM(qty), 0) FROM order_items i WHERE i.order_id = o.id) AS n
       FROM orders o WHERE o.public_code = $1`,
    [publicCode]
  );
  const o = rows[0];
  if (!o) return;
  const items = Number(o.n);
  await pushToAll(
    {
      type: "new-order",
      id: o.id,
      title: `New order #${o.order_no}`,
      body: `${o.customer_name} · ${o.order_type === "delivery" ? "Delivery" : "Pickup"} · ₹${o.subtotal} · ${items} item${items === 1 ? "" : "s"}`,
      url: "/admin",
    },
    subject
  );
}
