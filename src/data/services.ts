import type { ServiceCategory } from "@/types/catalog";

/**
 * The salon menu. Prices are whole rupees; `priceTo` marks anything that
 * scales with hair length or complexity, which is most of the colour work.
 *
 * Fixture data — `src/features/catalog/queries.ts` is what the app reads, so
 * this file is the only thing that changes when Supabase takes over.
 */
export const serviceCategories: ServiceCategory[] = [
  {
    slug: "hair",
    name: "Hair",
    description:
      "Cutting, colour and care for every texture. Consultation comes first, always — we would rather talk you out of a cut than send you home with one you did not want.",
    icon: "scissors",
    services: [
      {
        id: "svc-hair-cut-men",
        name: "Men's cut & style",
        description: "Clipper or scissor work, finished with a wash and blow-dry.",
        price: 700,
        duration: 40,
        audience: "men",
      },
      {
        id: "svc-hair-cut-women",
        name: "Women's cut & style",
        description: "Dry consultation, wet cut, blow-dry finish.",
        price: 1500,
        priceTo: 2600,
        duration: 60,
        audience: "women",
      },
      {
        id: "svc-hair-beard",
        name: "Beard shape & hot towel",
        price: 500,
        duration: 30,
        audience: "men",
      },
      {
        id: "svc-hair-fringe",
        name: "Fringe trim",
        description: "Free within four weeks of a full cut.",
        price: 300,
        duration: 15,
      },
      {
        id: "svc-hair-blowdry",
        name: "Wash & blow-dry",
        price: 900,
        priceTo: 1600,
        duration: 45,
      },
      {
        id: "svc-hair-colour",
        name: "Full colour",
        description: "Ammonia-free single process, root to tip.",
        price: 4200,
        priceTo: 8500,
        duration: 120,
      },
      {
        id: "svc-hair-roots",
        name: "Root touch-up",
        price: 2800,
        priceTo: 4000,
        duration: 75,
      },
      {
        id: "svc-hair-balayage",
        name: "Balayage & highlights",
        description: "Hand-painted, lived-in grow-out.",
        price: 7500,
        priceTo: 16000,
        duration: 210,
      },
      {
        id: "svc-hair-keratin",
        name: "Keratin smoothing",
        description: "Formaldehyde-free. Lasts three to four months.",
        price: 9500,
        priceTo: 22000,
        duration: 180,
      },
      {
        id: "svc-hair-treatment",
        name: "Deep repair treatment",
        description: "Bond-building mask with a fifteen-minute scalp massage.",
        price: 1800,
        priceTo: 3200,
        duration: 45,
      },
    ],
  },
  {
    slug: "nails",
    name: "Nails",
    description:
      "A calm corner, sterilised tools and no rushing. Everything is finished with cuticle oil and a hand massage you did not ask for but will be glad of.",
    icon: "hand",
    services: [
      {
        id: "svc-nail-mani",
        name: "Classic manicure",
        description: "Shape, cuticle work, buff and polish.",
        price: 900,
        duration: 45,
      },
      { id: "svc-nail-pedi", name: "Classic pedicure", price: 1300, duration: 55 },
      {
        id: "svc-nail-spa-pedi",
        name: "Spa pedicure",
        description: "Soak, scrub, mask and an extended calf massage.",
        price: 2200,
        duration: 75,
      },
      { id: "svc-nail-gel", name: "Gel manicure", price: 2400, duration: 60 },
      { id: "svc-nail-gel-pedi", name: "Gel pedicure", price: 2800, duration: 70 },
      {
        id: "svc-nail-extension",
        name: "Acrylic extensions",
        price: 3800,
        priceTo: 5200,
        duration: 120,
      },
      {
        id: "svc-nail-art",
        name: "Nail art",
        description: "Priced per nail. Chrome, French and hand-painted detail.",
        price: 150,
        priceTo: 600,
        duration: 30,
      },
      { id: "svc-nail-removal", name: "Soak-off & repair", price: 700, duration: 30 },
    ],
  },
  {
    slug: "beauty",
    name: "Beauty & Skin",
    description:
      "Facials, threading, waxing and makeup. Products are matched to your skin on the day, not to whatever the shelf is pushing that month.",
    icon: "sparkles",
    services: [
      {
        id: "svc-beauty-facial",
        name: "Signature facial",
        description: "Cleanse, exfoliate, extract, mask. Sixty unhurried minutes.",
        price: 2400,
        duration: 60,
      },
      {
        id: "svc-beauty-hydra",
        name: "Hydrating glow facial",
        price: 3800,
        priceTo: 5200,
        duration: 75,
      },
      { id: "svc-beauty-cleanup", name: "Express clean-up", price: 1200, duration: 30 },
      { id: "svc-beauty-threading", name: "Threading — brows", price: 200, duration: 15 },
      { id: "svc-beauty-threading-full", name: "Threading — full face", price: 700, duration: 30 },
      { id: "svc-beauty-wax-arms", name: "Waxing — full arms", price: 900, duration: 30 },
      { id: "svc-beauty-wax-legs", name: "Waxing — full legs", price: 1600, duration: 45 },
      {
        id: "svc-beauty-makeup",
        name: "Party makeup",
        price: 3500,
        priceTo: 6000,
        duration: 75,
      },
      {
        id: "svc-beauty-bridal",
        name: "Bridal package",
        description: "Trial, day-of makeup, hair and draping. Booked by consultation.",
        price: 18000,
        priceTo: 45000,
        duration: 300,
      },
    ],
  },
  {
    slug: "spa",
    name: "Spa & Massage",
    description:
      "The quiet room at the back. Head, neck and shoulders, or a full body hour when the week has been long.",
    icon: "flower",
    services: [
      {
        id: "svc-spa-head",
        name: "Head & scalp massage",
        description: "Warm oil, thirty minutes, no conversation required.",
        price: 1100,
        duration: 30,
      },
      { id: "svc-spa-back", name: "Back, neck & shoulders", price: 1800, duration: 45 },
      { id: "svc-spa-full", name: "Full body relaxation", price: 3200, duration: 75 },
      { id: "svc-spa-foot", name: "Foot reflexology", price: 1500, duration: 40 },
    ],
  },
];
