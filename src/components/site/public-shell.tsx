import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { CartSheet } from "@/components/site/cart-sheet";
import { MobileCartBar } from "@/components/site/mobile-cart-bar";

export function PublicShell({
  children,
  overHero = false,
  cartBar = true,
}: {
  children: ReactNode;
  overHero?: boolean;
  cartBar?: boolean;
}) {
  return (
    <>
      <SiteHeader overHero={overHero} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <CartSheet />
      {cartBar && <MobileCartBar />}
    </>
  );
}
