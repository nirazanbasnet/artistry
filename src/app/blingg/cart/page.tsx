import type { Metadata } from "next";

import { CartView } from "@/components/commerce/cart-view";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false, follow: true },
};

export default function BlinggCartPage() {
  return (
    <>
      <PageHero
        eyebrow="Blingg"
        title="Your bag"
        breadcrumbs={[
          { label: "Blingg", href: "/blingg" },
          { label: "Bag", href: "/blingg/cart" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CartView
          brand="blingg"
          continueHref="/blingg/collections"
          continueLabel="Back to the collection"
          checkoutHref="/blingg/checkout"
        />
      </section>
    </>
  );
}
