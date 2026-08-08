import type { Metadata } from "next";

import { Contact } from "@/components/sections/salon/contact";
import { PageHero } from "@/components/sections/page-hero";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Call, email or message Artistry Unisex Hair & Beauty Salon on Jhamsikhel Road, Lalitpur. Opening hours, directions and a contact form.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Say hello"
        title="Questions get"
        accent="answered the same day"
        description="Booking, products, bridal dates or something that does not fit a form — whichever way you reach us, someone real reads it."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Contact", href: "/contact" },
        ]}
      />

      <Contact />
    </>
  );
}
