import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { activeCredentials, adminForGoogleEmail, CALLBACK_PATH, exchangeCode, OAUTH_COOKIE, safeNext, siteOrigin } from "@/server/google";
import { createCustomerSession, upsertCustomer } from "@/server/customer";
import { createSession } from "@/server/auth";
import { clientIp, rateLimit } from "@/server/guard";

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Google sends the visitor back here. Add this exact address in Google Cloud as the redirect URI. */
export async function GET(req: NextRequest) {
  const origin = siteOrigin(req);
  let flow: { s?: string; v?: string; f?: string; n?: string } = {};
  try {
    flow = JSON.parse(req.cookies.get(OAUTH_COOKIE)?.value ?? "{}");
  } catch {
    flow = {};
  }
  const forWho = flow.f === "admin" ? "admin" : "customer";
  const back = forWho === "admin" ? "/admin/login" : "/account";
  const fail = (code: string) => {
    const r = NextResponse.redirect(`${origin}${back}?google=${code}`);
    r.cookies.delete({ name: OAUTH_COOKIE, path: "/api/auth" });
    return r;
  };

  const p = req.nextUrl.searchParams;
  if (p.get("error")) return fail(p.get("error") === "access_denied" ? "cancelled" : "failed");
  const code = p.get("code");
  const state = p.get("state");
  if (!code || !state || !flow.s || !flow.v || !same(state, flow.s)) return fail("expired");
  if (!rateLimit(`google-cb:${clientIp(req)}`, 20, 10 * 60_000)) return fail("busy");

  const creds = await activeCredentials(forWho);
  if (!creds) return fail("off");

  let user;
  try {
    user = await exchangeCode({ code, verifier: flow.v, redirectUri: origin + CALLBACK_PATH, ...creds });
  } catch (e) {
    console.error("google sign-in failed", (e as Error).message);
    return fail("failed");
  }
  if (!user.emailVerified) return fail("unverified");

  if (forWho === "admin") {
    const adminId = await adminForGoogleEmail(user.email);
    if (!adminId) return fail("not-allowed");
    await createSession(adminId);
  } else {
    await createCustomerSession(await upsertCustomer(user));
  }
  const res = NextResponse.redirect(origin + (forWho === "admin" ? "/admin" : safeNext(flow.n, "/account")));
  res.cookies.delete({ name: OAUTH_COOKIE, path: "/api/auth" });
  return res;
}
