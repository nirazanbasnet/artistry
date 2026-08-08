import type { Metadata } from "next";

import { CartView } from "@/components/commerce/cart-view";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false, follow: true },
};

export default function KidsCartPage() {
  return (
    <>
      <PageHero
        eyebrow="Artistry Kids Wear"
        title="Your cart"
        breadcrumbs={[
          { label: "Kids", href: "/kids" },
          { label: "Cart", href: "/kids/cart" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CartView
          brand="kids"
          continueHref="/kids/collections"
          continueLabel="Keep shopping"
          checkoutHref="/kids/checkout"
        />
      </section>
    </>
  );
}
