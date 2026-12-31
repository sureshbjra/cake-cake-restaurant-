import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { title: "Checkout | Cake & Cake", robots: { index: false } };

export default async function CheckoutPage() {
  await connection();
  const settings = await getSettings();
  return (
    <PublicShell cartBar={false}>
      <CheckoutForm settings={settings} />
    </PublicShell>
  );
}
