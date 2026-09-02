import type { Metadata } from "next";
import { Clock, MessageCircle, Phone } from "lucide-react";

import { BookingForm } from "@/components/forms/booking-form";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { siteConfig } from "@/config/site";
import { getServiceOptions } from "@/features/catalog/queries";
import { getTeam } from "@/features/content/queries";

export const metadata: Metadata = {
  title: "Book an appointment",
  description:
    "Request an appointment at Artistry Unisex Hair & Beauty Salon in Jhamsikhel. Tell us the service and a rough time, and we confirm by phone within a few hours.",
  alternates: { canonical: "/book" },
};

export default async function BookPage() {
  const services = await getServiceOptions();
  const team = await getTeam();
  const stylists = team.map(({ id, name, role }) => ({ id, name, role }));

  return (
    <>
      <PageHero
        eyebrow="Appointments"
        title="Tell us when suits,"
        accent="we will do the rest"
        description="Cuts and threading take walk-ins. Everything else runs better with a slot, especially colour and bridal work."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Book", href: "/book" },
        ]}
      />

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:gap-12">
          <Reveal>
            <BookingForm services={services} stylists={stylists} />
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-4">
            <div className="rounded-lg border border-border bg-muted p-6">
              <Phone className="size-5 text-primary" aria-hidden />
              <h2 className="mt-3 font-display text-lg">Rather just call?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Fastest option during opening hours, and the only way to book same-day.
              </p>
              <a
                href={siteConfig.phoneHref}
                className="mt-3 inline-block font-medium text-primary hover:underline"
              >
                {siteConfig.phone}
              </a>
            </div>

            <div className="rounded-lg border border-border bg-muted p-6">
              <MessageCircle className="size-5 text-primary" aria-hidden />
              <h2 className="mt-3 font-display text-lg">Viber & WhatsApp</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Send a reference photo and we will tell you honestly whether it is one
                sitting or three.
              </p>
              <p className="mt-3 font-medium">{siteConfig.whatsapp}</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <Clock className="size-5 text-primary" aria-hidden />
              <h2 className="mt-3 font-display text-lg">Opening hours</h2>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                {siteConfig.hours.map((entry) => (
                  <div key={entry.days} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{entry.days}</dt>
                    <dd className="font-medium">{entry.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-subtle">
                Saturdays fill up by mid-morning. Weekday mornings are the quietest — and
                twenty percent cheaper this month.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
