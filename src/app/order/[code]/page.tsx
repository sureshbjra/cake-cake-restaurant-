import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { OrderTracker } from "@/components/checkout/order-tracker";
import { getOrderByCode } from "@/server/orders";

export const metadata: Metadata = { title: "Your order | Cake & Cake", robots: { index: false } };

export default async function OrderPage(props: PageProps<"/order/[code]">) {
  await connection();
  const { code } = await props.params;
  const sp = await props.searchParams;
  const order = await getOrderByCode(code);
  if (!order) notFound();
  return (
    <PublicShell cartBar={false}>
      <OrderTracker
        code={code}
        isNew={sp.new === "1"}
        initial={{
          orderNo: order.orderNo,
          status: order.status,
          orderType: order.orderType,
          subtotal: order.subtotal,
          createdAt: order.createdAt,
          items: order.items.map((i) => ({ name: i.name, option: i.optionLabel, qty: i.qty, lineTotal: i.lineTotal })),
        }}
      />
    </PublicShell>
  );
}
