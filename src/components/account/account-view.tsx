"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, ReceiptText, UserRound } from "lucide-react";
import type { OrderStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { SITE } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { GOOGLE_MESSAGES, GoogleButton } from "@/components/site/google-button";

type Row = { order_no: number; public_code: string; status: string; subtotal: number; created_at: string; order_type: string };

export function AccountView({
  customer,
  googleOn,
  orders,
  message,
}: {
  customer: { name: string; email: string; picture: string } | null;
  googleOn: boolean;
  orders: Row[];
  message: string;
}) {
  const router = useRouter();
  const note = message ? GOOGLE_MESSAGES[message] : "";
  return (
    <div className="bg-[#faf1e6]">
      <section className="bg-[radial-gradient(ellipse_at_80%_0%,#6b121b,#26130e_60%,#1d0e0a)] px-5 pt-28 pb-10 text-[#faf1e6] sm:px-8 sm:pt-36">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">{SITE.name}</p>
          <h1 className="mt-3 font-serif text-5xl font-bold">Your account</h1>
          <p className="mt-3 max-w-xl text-[#faf1e6]/90">
            {customer ? "Your orders from this site, newest first." : "Sign in to keep your details for next time and see your orders in one place. You can still order without signing in."}
          </p>
        </div>
      </section>
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8 pb-24 sm:px-8">
        {note && <p role="alert" className="rounded-2xl bg-[#b3261e]/10 p-4 text-sm font-semibold text-[#b3261e]">{note}</p>}

        {!customer && (
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            {googleOn ? (
              <>
                <GoogleButton href="/api/auth/google?for=customer&next=/account" className="w-full sm:w-auto" />
                <p className="mt-3 text-sm text-[#5a4239]">We only get your name, email and profile photo from Google.</p>
              </>
            ) : (
              <p className="text-[#241410]">Signing in isn&apos;t available yet. You can order without an account.</p>
            )}
            <Link href="/menu" className="mt-5 inline-flex items-center gap-1 font-semibold text-[#4a0e14]">
              Go to the menu <ChevronRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        )}

        {customer && (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
              {customer.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={customer.picture} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#4a0e14] text-[#f2a922]">
                  <UserRound className="h-7 w-7" aria-hidden />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-xl font-bold text-[#241410]">{customer.name || customer.email}</p>
                <p className="truncate text-sm text-[#5a4239]">{customer.email}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/account/logout", { method: "POST" }).catch(() => null);
                  router.refresh();
                }}
                className="inline-flex shrink-0 basis-full items-center justify-center gap-1.5 rounded-full border border-[#4a0e14]/25 px-4 py-2 text-sm font-semibold text-[#4a0e14] sm:basis-auto"
              >
                <LogOut className="h-4 w-4" aria-hidden /> Sign out
              </button>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#241410]">
                <ReceiptText className="h-6 w-6 text-[#c97719]" aria-hidden /> Your orders
              </h2>
              {orders.length === 0 ? (
                <p className="mt-3 text-[#5a4239]">
                  No orders yet. Orders you place while signed in show up here.{" "}
                  <Link href="/menu" className="font-semibold text-[#4a0e14] underline">
                    Order now
                  </Link>
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#efe1d1]">
                  {orders.map((o) => (
                    <li key={o.public_code}>
                      <Link href={`/order/${o.public_code}`} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[#241410]">Order #{o.order_no}</p>
                          <p className="text-sm text-[#5a4239]">
                            {new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })} ·{" "}
                            {o.order_type === "delivery" ? "Delivery" : "Pickup"}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#faf1e6] px-3 py-1 text-xs font-bold text-[#4a0e14]">{STATUS_LABELS[o.status as OrderStatus] ?? o.status}</span>
                        <span className="w-16 text-right font-semibold">{formatINR(o.subtotal)}</span>
                        <ChevronRight className="h-4 w-4 text-[#5a4239]" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
