import type { Metadata } from "next";

import { CheckoutForm } from "@/components/forms/checkout-form";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function SalonCheckoutPage() {
  return (
    <>
      <PageHero
        eyebrow="Almost there"
        title="Where should it"
        accent="go?"
        description="No card details — we email you to arrange payment once the order is confirmed."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout", href: "/checkout" },
        ]}
      />

      <section className="container-page py-10 lg:py-14">
        <CheckoutForm brand="salon" shopHref="/shop" shopLabel="Back to the shop" />
      </section>
    </>
  );
}
