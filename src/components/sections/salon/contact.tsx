import { Mail, MapPin, Phone } from "lucide-react";

import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { sectionIds, siteConfig } from "@/config/site";
import { contact } from "@/content/salon";

export function Contact() {
  const tiles = [
    {
      icon: Phone,
      title: "Call us",
      body: siteConfig.phone,
      href: siteConfig.phoneHref,
      note: "Someone picks up during opening hours.",
    },
    {
      icon: MapPin,
      title: "Find us",
      body: siteConfig.address.street,
      href: siteConfig.mapsUrl,
      note: `${siteConfig.address.locality}, ${siteConfig.address.region}`,
    },
    {
      icon: Mail,
      title: "Email us",
      body: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
      note: "Replies the same working day.",
    },
  ];

  return (
    <section id={sectionIds.contact} className="container-page scroll-mt-24 py-16 lg:py-24">
      <Reveal>
        <SectionHeading
          eyebrow={contact.eyebrow}
          title={contact.title}
          accent={contact.titleAccent}
          description={contact.description}
        />
      </Reveal>

      <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[1.3fr_0.7fr] lg:gap-10">
        <Reveal delay={0.08}>
          <ContactForm />
        </Reveal>

        <Reveal delay={0.16}>
          <ul className="flex flex-col gap-4">
            {tiles.map((tile) => (
              <li key={tile.title}>
                <a
                  href={tile.href}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-muted p-5 transition-colors hover:bg-accent"
                >
                  <span className="grid size-9 place-items-center rounded-pill bg-card text-primary">
                    <tile.icon className="size-4" aria-hidden />
                  </span>
                  <span className="text-xs tracking-[0.16em] text-subtle uppercase">
                    {tile.title}
                  </span>
                  <span className="font-display text-base wrap-break-word">{tile.body}</span>
                  <span className="text-sm text-muted-foreground">{tile.note}</span>
                </a>
              </li>
            ))}

            <li className="rounded-lg border border-border bg-card p-5">
              <h3 className="text-xs tracking-[0.16em] text-subtle uppercase">Opening hours</h3>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                {siteConfig.hours.map((entry) => (
                  <div key={entry.days} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{entry.days}</dt>
                    <dd className="font-medium">{entry.time}</dd>
                  </div>
                ))}
              </dl>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
