import { NextResponse, type NextRequest } from "next/server";
import { activeCredentials, authorizeUrl, CALLBACK_PATH, newFlow, OAUTH_COOKIE, safeNext, siteOrigin } from "@/server/google";
import { clientIp, rateLimit } from "@/server/guard";
import { secureCookies } from "@/server/customer";

/** Starts Google sign-in: /api/auth/google?for=customer|admin&next=/path */
export async function GET(req: NextRequest) {
  const forWho = req.nextUrl.searchParams.get("for") === "admin" ? "admin" : "customer";
  const origin = siteOrigin(req);
  const back = forWho === "admin" ? "/admin/login" : "/account";
  if (!rateLimit(`google:${clientIp(req)}`, 30, 10 * 60_000)) return NextResponse.redirect(`${origin}${back}?google=busy`);
  const creds = await activeCredentials(forWho);
  if (!creds) return NextResponse.redirect(`${origin}${back}?google=off`);
  const next = forWho === "admin" ? "/admin" : safeNext(req.nextUrl.searchParams.get("next"), "/account");
  const flow = newFlow();
  const res = NextResponse.redirect(
    authorizeUrl({ clientId: creds.clientId, redirectUri: origin + CALLBACK_PATH, state: flow.state, challenge: flow.challenge })
  );
  res.cookies.set(OAUTH_COOKIE, JSON.stringify({ s: flow.state, v: flow.verifier, f: forWho, n: next }), {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 600,
  });
  return res;
}
