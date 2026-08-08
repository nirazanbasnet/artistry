import type { Metadata } from "next";

import { CheckoutForm } from "@/components/forms/checkout-form";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function KidsCheckoutPage() {
  return (
    <>
      <PageHero
        eyebrow="Last bit"
        title="Where should it"
        accent="go?"
        description="No card details — we email you to arrange payment once the order is confirmed."
        breadcrumbs={[
          { label: "Kids", href: "/kids" },
          { label: "Cart", href: "/kids/cart" },
          { label: "Checkout", href: "/kids/checkout" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CheckoutForm brand="kids" shopHref="/kids/collections" shopLabel="Keep shopping" />
      </section>
    </>
  );
}
