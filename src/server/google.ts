import { createHash, randomBytes } from "node:crypto";
import { query } from "@/lib/db";
import { decryptSecret, encryptSecret } from "@/server/secret-box";

export const CALLBACK_PATH = "/api/auth/callback/google";
const AUTH_URL = process.env.GOOGLE_AUTH_URL || "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = process.env.GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token";
const USERINFO_URL = process.env.GOOGLE_USERINFO_URL || "https://openidconnect.googleapis.com/v1/userinfo";

interface Stored {
  clientId?: string;
  secretBox?: string;
  customerEnabled?: boolean;
  adminEnabled?: boolean;
}

export interface GoogleConfig {
  clientId: string;
  hasSecret: boolean;
  secretReadable: boolean;
  customerEnabled: boolean;
  adminEnabled: boolean;
}

async function readStored(): Promise<Stored> {
  const rows = await query<{ value: Stored }>("SELECT value FROM settings WHERE key = 'google_oauth'");
  return (rows[0]?.value as Stored) ?? {};
}

/** Safe to show in the dashboard: never includes the secret. */
export async function getGoogleConfig(): Promise<GoogleConfig> {
  const s = await readStored();
  const secret = s.secretBox ? decryptSecret(s.secretBox) : null;
  return {
    clientId: s.clientId ?? "",
    hasSecret: !!s.secretBox,
    secretReadable: !!secret,
    customerEnabled: !!s.customerEnabled,
    adminEnabled: !!s.adminEnabled,
  };
}

export async function saveGoogleConfig(patch: { clientId?: string; clientSecret?: string; customerEnabled?: boolean; adminEnabled?: boolean }) {
  const s = await readStored();
  const next: Stored = { ...s };
  if (patch.clientId !== undefined) next.clientId = patch.clientId;
  if (patch.clientSecret !== undefined) next.secretBox = patch.clientSecret ? encryptSecret(patch.clientSecret) : undefined;
  if (patch.customerEnabled !== undefined) next.customerEnabled = patch.customerEnabled;
  if (patch.adminEnabled !== undefined) next.adminEnabled = patch.adminEnabled;
  await query(
    `INSERT INTO settings (key, value) VALUES ('google_oauth', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(next)]
  );
}

/** Client id and secret, only when Google sign-in is turned on for that use. */
export async function activeCredentials(forWho: "customer" | "admin"): Promise<{ clientId: string; clientSecret: string } | null> {
  const s = await readStored();
  if (forWho === "customer" ? !s.customerEnabled : !s.adminEnabled) return null;
  const clientSecret = s.secretBox ? decryptSecret(s.secretBox) : null;
  if (!s.clientId || !clientSecret) return null;
  return { clientId: s.clientId, clientSecret };
}

export async function googleEnabled(forWho: "customer" | "admin"): Promise<boolean> {
  const s = await readStored();
  return !!(s.clientId && s.secretBox && (forWho === "customer" ? s.customerEnabled : s.adminEnabled));
}

/** Public address of the site, from the proxy headers nginx sets (or PUBLIC_URL). */
export function siteOrigin(req: Request): string {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost";
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export const OAUTH_COOKIE = "cc_oauth";

export function newFlow() {
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { state, verifier, challenge };
}

export function authorizeUrl(o: { clientId: string; redirectUri: string; state: string; challenge: string }) {
  const u = new URL(AUTH_URL);
  u.searchParams.set("client_id", o.clientId);
  u.searchParams.set("redirect_uri", o.redirectUri);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", "openid email profile");
  u.searchParams.set("state", o.state);
  u.searchParams.set("code_challenge", o.challenge);
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("prompt", "select_account");
  return u.toString();
}

export interface GoogleUser {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string;
}

/** Trades the one-time code for the user's Google profile, straight from Google. */
export async function exchangeCode(o: { code: string; verifier: string; redirectUri: string; clientId: string; clientSecret: string }): Promise<GoogleUser> {
  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: o.code,
      client_id: o.clientId,
      client_secret: o.clientSecret,
      redirect_uri: o.redirectUri,
      grant_type: "authorization_code",
      code_verifier: o.verifier,
    }),
    cache: "no-store",
  });
  const tok = (await tokenRes.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!tokenRes.ok || !tok.access_token) throw new Error(`token:${tok.error ?? tokenRes.status}`);
  const infoRes = await fetch(USERINFO_URL, { headers: { Authorization: `Bearer ${tok.access_token}` }, cache: "no-store" });
  const info = (await infoRes.json().catch(() => ({}))) as Record<string, unknown>;
  if (!infoRes.ok || typeof info.sub !== "string" || typeof info.email !== "string") throw new Error("userinfo");
  return {
    sub: info.sub,
    email: info.email.toLowerCase(),
    emailVerified: info.email_verified === true || info.email_verified === "true",
    name: typeof info.name === "string" ? info.name.slice(0, 120) : "",
    picture: typeof info.picture === "string" && info.picture.startsWith("https://") ? info.picture.slice(0, 500) : "",
  };
}

/** Only a path on this site, never another site. */
export function safeNext(next: string | null | undefined, fallback: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next.slice(0, 300);
}

/* Dashboard Google accounts the owner allows */
export async function listAdminGoogle() {
  return query<{ email: string; username: string; added_at: string }>(
    `SELECT g.email, a.username, g.added_at FROM admin_google g JOIN admins a ON a.id = g.admin_id ORDER BY g.added_at`
  );
}
export async function addAdminGoogle(email: string, adminId: number) {
  await query(
    `INSERT INTO admin_google (email, admin_id) VALUES ($1, $2) ON CONFLICT (email) DO UPDATE SET admin_id = EXCLUDED.admin_id`,
    [email.toLowerCase(), adminId]
  );
}
export async function removeAdminGoogle(email: string) {
  await query("DELETE FROM admin_google WHERE email = $1", [email.toLowerCase()]);
}
export async function adminForGoogleEmail(email: string): Promise<number | null> {
  const rows = await query<{ admin_id: number }>("SELECT admin_id FROM admin_google WHERE email = $1", [email.toLowerCase()]);
  return rows[0]?.admin_id ?? null;
}
