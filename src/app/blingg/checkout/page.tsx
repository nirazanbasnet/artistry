import type { Metadata } from "next";

import { CheckoutForm } from "@/components/forms/checkout-form";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function BlinggCheckoutPage() {
  return (
    <>
      <PageHero
        eyebrow="Almost yours"
        title="Where should it"
        accent="go?"
        description="No card details — we email you to arrange payment once the order is confirmed."
        breadcrumbs={[
          { label: "Blingg", href: "/blingg" },
          { label: "Bag", href: "/blingg/cart" },
          { label: "Checkout", href: "/blingg/checkout" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CheckoutForm
          brand="blingg"
          shopHref="/blingg/collections"
          shopLabel="Back to the collection"
        />
      </section>
    </>
  );
}
