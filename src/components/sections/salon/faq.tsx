import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { sectionIds } from "@/config/site";
import { faqSection } from "@/content/salon";
import { getFaqs } from "@/features/content/queries";

/**
 * Split heading on the left, accordion on the right — the reference's layout,
 * and the one that keeps a long answer list from pushing the CTA off screen.
 */
export async function Faq() {
  const faqs = await getFaqs();

  return (
    <section id={sectionIds.faq} className="scroll-mt-24 bg-muted py-16 lg:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            align="left"
            title={faqSection.title}
            accent={faqSection.titleAccent}
            description={faqSection.description}
          />
          <Button asChild className="mt-6">
            <Link href={faqSection.action.href}>{faqSection.action.label}</Link>
          </Button>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-border">
                <AccordionTrigger className="text-left font-sans text-base hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
