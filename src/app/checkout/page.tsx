import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getSettings } from "@/server/settings";
import { getCustomer, lastDetails } from "@/server/customer";
import { googleEnabled } from "@/server/google";

export const metadata: Metadata = { title: "Checkout | Cake & Cake", robots: { index: false } };

export default async function CheckoutPage() {
  await connection();
  const [settings, customer, googleOn] = await Promise.all([getSettings(), getCustomer(), googleEnabled("customer")]);
  const last = customer ? await lastDetails(customer.id) : null;
  return (
    <PublicShell cartBar={false}>
      <CheckoutForm
        settings={settings}
        googleOn={googleOn}
        customer={customer ? { name: customer.name, email: customer.email } : null}
        saved={last ? { name: last.customer_name, phone: last.phone, address: last.address } : null}
      />
    </PublicShell>
  );
}
