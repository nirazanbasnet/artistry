import { sectionIds, siteConfig } from "@/config/site";

/**
 * Every string rendered on the salon landing page.
 *
 * Copy lives here as plain data rather than inside components: one file to
 * proofread, one file to hand a copywriter, and the FAQ/schema pair below
 * cannot drift because both read the same source.
 */

export const hero = {
  badge: "Kathmandu · Since 2014",
  title: "Ready for a look",
  titleAccent: "that feels like you?",
  description:
    "A unisex salon in Jhamsikhel where the consultation matters as much as the cut. Hair, nails and beauty, unhurried.",
  actions: {
    primary: { label: "Book an appointment", href: "/book" },
    secondary: { label: "See the full menu", href: "/services" },
  },
  /** The three collage panels. Aspect ratios are load-bearing — see the section. */
  collage: [
    { src: "/images/salon/hero-nail-detail.webp", alt: "A finished manicure" },
    { src: "/images/salon/hero-colour.webp", alt: "Colour being worked through mid-lengths" },
    { src: "/images/salon/hero-chair.webp", alt: "A client in the chair mid-cut" },
  ],
  aside: {
    title: "Walk in, or plan ahead",
    body: "Cuts and threading take walk-ins. Colour, keratin and bridal work need a slot — tell us roughly when suits and we will confirm within a few hours.",
  },
};

export const pillars = {
  eyebrow: "What we do",
  title: "The foundation",
  titleAccent: "of great style",
  description:
    "Four rooms, one standard. Every treatment starts with a conversation about what your hair and skin can actually take.",
  footnote:
    "Our team trains twice a year — in Kathmandu, Delhi and Bangkok — so the techniques on this menu stay current.",
};

export const proof = {
  eyebrow: "Why us",
  title: "Rooted in calm.",
  titleAccent: "Built on detail.",
  stats: [
    { value: 4.9, decimals: 1, label: "Average rating", note: "412 Google reviews" },
    { value: 12, suffix: "+", label: "Years in Jhamsikhel", note: "Open since 2014" },
    { value: 94, suffix: "%", label: "Rebook rate", note: "Within three months" },
  ],
  quote: {
    text: "Artistry is where calm meets style. Clean tools, honest advice, no drama. If a colour will wreck your hair, we will say so and offer you something better.",
    author: "Sabina Rai",
    role: "Founder · Senior Stylist",
  },
};

export const menu = {
  eyebrow: "Price list",
  title: "Services that",
  titleAccent: "speak your style",
  description:
    "Colour and keratin are priced by length and condition, so the range is real, not a hedge. You get an exact quote at consultation, before anything starts.",
  action: { label: "See every service", href: "/services" },
};

export const reviews = {
  eyebrow: "Kind words",
  title: "Why they keep",
  titleAccent: "coming back",
  action: { label: "Read all reviews", href: siteConfig.reviewsUrl },
};

export const promo = {
  eyebrow: "This month",
  title: "Weekday mornings,",
  titleAccent: "twenty percent off",
  description:
    "Sunday to Thursday before noon, every hair and nail service is twenty percent lighter. Quietest hours in the salon, same team.",
  action: { label: "Claim a morning slot", href: "/book" },
  badges: [
    { title: "Curated", body: "Ammonia-free colour and sulphate-free care, chosen per head." },
    { title: "Polished", body: "Tools sterilised between every client, no exceptions." },
    { title: "Trusted", body: "Twelve years in the same street, mostly the same faces." },
  ],
};

export const crew = {
  eyebrow: "The team",
  title: "Crafted by",
  titleAccent: "calm hands",
  description:
    "Four specialists, each with their own chair and their own waiting list. Ask for whoever you like when you book.",
};

export const faqSection = {
  eyebrow: "Good to know",
  title: "Everything you",
  titleAccent: "might wonder",
  description: "Still unsure about something? Call the salon — someone picks up.",
  action: { label: "Ask us directly", href: `/#${sectionIds.contact}` },
};

export const contact = {
  eyebrow: "Say hello",
  title: "Reach out,",
  titleAccent: "stay polished",
  description:
    "Questions about a service, a product order or a bridal date — send them here and we will come back to you the same day.",
  form: {
    title: "Get in touch",
    submit: "Send message",
  },
};

export const discover = {
  eyebrow: "Also from Artistry",
  title: "Two more ways",
  titleAccent: "to leave happy",
  description:
    "The salon is only part of it. Blingg sits at the front counter and Artistry Kids Wear is upstairs — both order online, both collect in store.",
};
