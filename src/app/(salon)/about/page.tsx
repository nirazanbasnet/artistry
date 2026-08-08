import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { Crew } from "@/components/sections/salon/crew";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About the salon",
  description:
    "Artistry has been cutting, colouring and caring for hair in Jhamsikhel since 2014 — a genuinely unisex salon where the consultation matters as much as the service.",
  alternates: { canonical: "/about" },
};

const principles = [
  {
    title: "The consultation is the service",
    body: "Nothing starts until we have talked about what your hair or skin can actually take. Sometimes that means talking you out of the thing you came in for, and staging it across two visits instead.",
  },
  {
    title: "Unisex means unisex",
    body: "Men's grooming is a full room here with its own chair, its own tools and its own price list — not a concession squeezed in between two colour clients.",
  },
  {
    title: "Clean, every time",
    body: "Tools are sterilised between every client. Nail files and buffers are single-use. None of this is remarkable; it is just the floor, and we would rather say it plainly than imply it.",
  },
  {
    title: "Honest pricing",
    body: "Ranges on the menu are real. You get the exact number at consultation and it does not move at the counter.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Since 2014"
        title="A quiet room on"
        accent="Jhamsikhel Road"
        description="Twelve years in the same street, mostly the same faces behind the chairs. Artistry started as two stations and a shared basin; it is now four rooms and a team of specialists."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
        ]}
      />

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal>
            <Photo
              src="/images/salon/about-salon-interior.webp"
              alt="The front room of the salon"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-4/3 w-full rounded-xl"
            />
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-5">
            <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight">
              We opened because the good salons
              <em className="text-primary italic"> were never calm</em>
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Sabina spent eight years in busy chains in Delhi and Bangkok, where the work
              was excellent and the experience was not. The idea behind Artistry was simple
              and slightly stubborn: keep the technical standard, take out the rush.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              In practice that means fewer chairs than the floor could hold, appointments
              that run long enough to finish properly, and a team that trains twice a year
              so the menu never quietly falls a decade behind.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Button asChild variant="ink">
                <Link href="/book">Book an appointment</Link>
              </Button>
              <Button asChild variant="outline">
                <a href={siteConfig.mapsUrl} target="_blank" rel="noreferrer noopener">
                  Find the salon
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-muted py-16 lg:py-24">
        <div className="container-page">
          <Reveal>
            <h2 className="max-w-xl font-display text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight">
              Four things we do not
              <em className="text-primary italic"> negotiate on</em>
            </h2>
          </Reveal>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {principles.map((principle, i) => (
              <Reveal as="li" key={principle.title} delay={i * 0.06}>
                <div className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-6">
                  <span className="font-display text-2xl text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-lg">{principle.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {principle.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Crew />
    </>
  );
}
