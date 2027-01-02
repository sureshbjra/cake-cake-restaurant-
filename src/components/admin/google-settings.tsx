"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, Trash2 } from "lucide-react";
import { api } from "@/components/admin/api";
import { Switch, useToast } from "@/components/admin/ui";

type G = {
  clientId: string;
  hasSecret: boolean;
  secretReadable: boolean;
  customerEnabled: boolean;
  adminEnabled: boolean;
  allowed: { email: string; added_at: string }[];
  origin: string;
  redirectUri: string;
  canStoreSecret: boolean;
};

function CopyRow({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-[#5a4239]">{label}</span>
      <div className="flex items-center gap-2 rounded-xl bg-[#faf1e6] p-2 pl-3">
        <code className="min-w-0 flex-1 text-xs break-all text-[#241410]">{value}</code>
        <button
          type="button"
          aria-label={`Copy ${label}`}
          onClick={() => {
            navigator.clipboard?.writeText(value).then(() => {
              setDone(true);
              setTimeout(() => setDone(false), 1500);
            });
          }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-[#4a0e14]"
        >
          {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export function GoogleSettings() {
  const [g, setG] = useState<G | null>(null);
  const [clientId, setClientId] = useState("");
  const [secret, setSecret] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let live = true;
    api<G>("/api/admin/google")
      .then((d) => {
        if (!live) return;
        setG(d);
        setClientId(d.clientId);
      })
      .catch((e) => toast((e as Error).message, "err"));
    return () => {
      live = false;
    };
  }, [toast]);

  async function send(method: string, body: unknown, msg: string) {
    setBusy(true);
    try {
      const d = await api<G>("/api/admin/google", method, body);
      setG(d);
      setClientId(d.clientId);
      toast(msg);
      return true;
    } catch (e) {
      toast((e as Error).message, "err");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!g) {
    return (
      <section className="rounded-3xl bg-white p-5 shadow-sm md:col-span-2">
        <h3 className="font-serif text-xl font-bold">Google sign-in</h3>
        <p className="mt-3 flex items-center gap-2 text-sm text-[#5a4239]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </p>
      </section>
    );
  }

  const ready = !!g.clientId && g.hasSecret && g.secretReadable;

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm md:col-span-2">
      <h3 className="font-serif text-xl font-bold">Google sign-in</h3>
      <p className="mt-1 text-sm text-[#5a4239]">
        Lets customers sign in with Google to see their orders, and lets the Gmail addresses you add below open this dashboard. Your username and password keep working.
      </p>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold">1. In Google Cloud, add these to your OAuth client</p>
          <CopyRow label="Authorized JavaScript origin" value={g.origin} />
          <CopyRow label="Authorized redirect URI" value={g.redirectUri} />

          <p className="mt-2 text-sm font-semibold">2. Paste the Client ID and Client secret</p>
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const body: Record<string, string> = { clientId };
              if (secret) body.clientSecret = secret;
              if (await send("PATCH", body, "Google keys saved")) setSecret("");
            }}
          >
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Client ID
              <input className="input" value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="…apps.googleusercontent.com" autoComplete="off" spellCheck={false} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Client secret
              <input
                className="input"
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder={g.hasSecret ? "Saved. Type a new one only to replace it" : "Paste the client secret"}
                autoComplete="off"
              />
              <span className="font-normal text-[#5a4239]">
                {g.hasSecret
                  ? g.secretReadable
                    ? "A secret is saved, locked (encrypted) on the server. It is never shown again."
                    : "The saved secret can't be unlocked on this server any more. Paste it again."
                  : "Stored locked (encrypted) on the server, never shown again."}
              </span>
            </label>
            {!g.canStoreSecret && <p className="text-sm font-semibold text-[#b3261e]">This server has no key to lock secrets with yet.</p>}
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={busy || (!secret && clientId === g.clientId)} className="h-11 rounded-full bg-[#4a0e14] px-5 text-sm font-semibold text-[#faf1e6] disabled:opacity-50">
                Save keys
              </button>
              {g.hasSecret && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Remove the saved Google keys? Google sign-in will stop working.")) send("PATCH", { clientId: "", clientSecret: "", customerEnabled: false, adminEnabled: false }, "Google keys removed");
                  }}
                  className="h-11 rounded-full border border-[#b3261e]/40 px-5 text-sm font-semibold text-[#b3261e]"
                >
                  Remove keys
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold">3. Switch it on</p>
          <div className="flex flex-col divide-y divide-[#efe1d1] rounded-2xl border border-[#efe1d1] px-4">
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-semibold">Customers on the website</p>
                <p className="text-sm text-[#5a4239]">Shows &quot;Sign in with Google&quot; at checkout and on the account page. Optional for them.</p>
              </div>
              <Switch label="Customers on the website" checked={g.customerEnabled} disabled={busy || !ready} onChange={(v) => send("PATCH", { customerEnabled: v }, v ? "Customer sign-in on" : "Customer sign-in off")} />
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-semibold">Dashboard</p>
                <p className="text-sm text-[#5a4239]">Shows &quot;Sign in with Google&quot; on the dashboard login, only for the addresses below.</p>
              </div>
              <Switch label="Dashboard" checked={g.adminEnabled} disabled={busy || !ready} onChange={(v) => send("PATCH", { adminEnabled: v }, v ? "Dashboard Google sign-in on" : "Dashboard Google sign-in off")} />
            </div>
          </div>
          {!ready && <p className="text-sm text-[#5a4239]">Save the Client ID and Client secret first.</p>}

          <p className="mt-2 text-sm font-semibold">Gmail addresses allowed into the dashboard</p>
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await send("POST", { email }, "Address added")) setEmail("");
            }}
          >
            <input className="input min-w-0 flex-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" autoComplete="off" />
            <button type="submit" disabled={busy || !email} className="h-11 shrink-0 rounded-full bg-[#f2a922] px-5 text-sm font-semibold text-[#26130e] disabled:opacity-50">
              Add
            </button>
          </form>
          {g.allowed.length === 0 ? (
            <p className="text-sm text-[#5a4239]">No addresses yet. Nobody can open the dashboard with Google until you add one.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-[#efe1d1]">
              {g.allowed.map((a) => (
                <li key={a.email} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate text-sm font-semibold">{a.email}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${a.email}`}
                    disabled={busy}
                    onClick={() => send("DELETE", { email: a.email }, "Address removed")}
                    className="grid h-9 w-9 place-items-center rounded-full text-[#b3261e] hover:bg-[#b3261e]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
