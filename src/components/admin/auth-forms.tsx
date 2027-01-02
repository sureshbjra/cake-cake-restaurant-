"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole } from "lucide-react";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { GOOGLE_MESSAGES, GoogleButton } from "@/components/site/google-button";

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_70%_0%,#6b121b,#26130e_60%,#1d0e0a)] px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <MughalLogo light />
        </div>
        <div className="rounded-3xl bg-[#faf1e6] p-6 shadow-2xl">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#4a0e14] text-[#f2a922]">
            <LockKeyhole className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-[#5a4239]">{sub}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Something went wrong");
  return d;
}

export function LoginForm({ googleOn = false, message = "" }: { googleOn?: boolean; message?: string }) {
  const router = useRouter();
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(message ? GOOGLE_MESSAGES[message] ?? "" : "");
  return (
    <Shell title="Sign in" sub="Cake & Cake dashboard">
      <form
        className="mt-6 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          try {
            await post("/api/admin/login", { username, password });
            router.replace("/admin");
            router.refresh();
          } catch (x) {
            setErr((x as Error).message);
            setBusy(false);
          }
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Username
          <input className="input" autoComplete="username" value={username} onChange={(e) => setU(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password
          <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setP(e.target.value)} required />
        </label>
        {err && <p role="alert" className="rounded-xl bg-[#b3261e]/10 p-3 text-sm font-semibold text-[#b3261e]">{err}</p>}
        <button disabled={busy} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4a0e14] font-bold text-[#faf1e6] disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>
      {googleOn && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs font-semibold text-[#5a4239] uppercase">
            <span className="h-px flex-1 bg-[#e5d2be]" /> or <span className="h-px flex-1 bg-[#e5d2be]" />
          </div>
          <GoogleButton href="/api/auth/google?for=admin" className="w-full" />
          <p className="mt-2 text-center text-xs text-[#5a4239]">Only Google accounts the owner has added in Settings.</p>
        </>
      )}
    </Shell>
  );
}

export function SetupForm() {
  const router = useRouter();
  const [token, setT] = useState("");
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [confirm, setC] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <Shell title="Create the owner login" sub="One time only. You need the setup code from the server.">
      <form
        className="mt-6 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          if (password !== confirm) return setErr("The two passwords don't match");
          if (password.length < 10) return setErr("Use at least 10 characters");
          setBusy(true);
          try {
            await post("/api/admin/setup", { token, username, password });
            router.replace("/admin");
            router.refresh();
          } catch (x) {
            setErr((x as Error).message);
            setBusy(false);
          }
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Setup code
          <input className="input" autoComplete="off" value={token} onChange={(e) => setT(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Username
          <input className="input" autoComplete="username" value={username} onChange={(e) => setU(e.target.value)} required minLength={3} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password (10+ characters)
          <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setP(e.target.value)} required minLength={10} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password again
          <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setC(e.target.value)} required />
        </label>
        {err && <p role="alert" className="rounded-xl bg-[#b3261e]/10 p-3 text-sm font-semibold text-[#b3261e]">{err}</p>}
        <button disabled={busy} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4a0e14] font-bold text-[#faf1e6] disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create login
        </button>
      </form>
    </Shell>
  );
}
