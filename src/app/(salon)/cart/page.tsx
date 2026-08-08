import type { Metadata } from "next";

import { CartView } from "@/components/commerce/cart-view";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Your cart",
  // A cart is per-visitor and has nothing to rank for.
  robots: { index: false, follow: true },
};

export default function SalonCartPage() {
  return (
    <>
      <PageHero
        eyebrow="Salon shop"
        title="Your cart"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: "Cart", href: "/cart" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CartView
          brand="salon"
          continueHref="/shop"
          continueLabel="Back to the shop"
          checkoutHref="/checkout"
        />
      </section>
    </>
  );
}
