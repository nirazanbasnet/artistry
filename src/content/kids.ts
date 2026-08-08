/** Every string on the Artistry Kids Wear storefront. */

export const hero = {
  eyebrow: "Artistry Kids Wear",
  title: "Clothes that can",
  titleAccent: "keep up",
  description:
    "Upstairs from the salon: cotton that survives the wash, knees that survive the year, and sizing that tells you the truth. Babies to fourteen.",
  actions: {
    primary: { label: "Shop by age", href: "/kids/collections" },
    secondary: { label: "Visit the salon", href: "/" },
  },
  badges: ["Cotton first", "Reinforced knees", "Honest sizing", "Collect in store"],
};

export const ages = {
  eyebrow: "Shop by age",
  title: "Start with",
  titleAccent: "how big they are",
  description:
    "Sizes run to age, not to a chart nobody can find. If they are between two, take the bigger — everything here is cut with a little room.",
};

export const promises = {
  eyebrow: "Why parents come back",
  title: "Four things we",
  titleAccent: "get right",
  points: [
    {
      title: "It goes in the machine",
      body: "Everything on this page is 40° machine wash. Nothing is hand-wash-only, because nobody hand-washes a toddler's leggings.",
    },
    {
      title: "Poppers where you need them",
      body: "Full-length leg openings on babywear, envelope necks on bodysuits. Small things that matter at three in the morning.",
    },
    {
      title: "Reinforced where it goes",
      body: "Double knees on toddler trousers, taped shoulder seams on tees. We put the fabric where the wear actually happens.",
    },
    {
      title: "Sized with room",
      body: "Cut generously through the chest and waist so a jacket bought in October still fits in March. Adjustable waistbands from 2y up.",
    },
  ],
};

export const gifting = {
  eyebrow: "Gifting",
  title: "New baby in",
  titleAccent: "the family?",
  description:
    "Tell us the age and the budget at the salon counter and we will put a set together, wrapped, while you are in the chair. No charge for the wrapping.",
  action: { label: "Ask at the counter", href: "/contact" },
};

export const sizing = {
  eyebrow: "Sizing",
  title: "When they are",
  titleAccent: "between sizes",
  rows: [
    { age: "0–3m", height: "50–62 cm", weight: "3.5–6 kg" },
    { age: "3–6m", height: "62–68 cm", weight: "6–8 kg" },
    { age: "6–12m", height: "68–76 cm", weight: "8–10 kg" },
    { age: "12–18m", height: "76–83 cm", weight: "10–11 kg" },
    { age: "2y", height: "86–92 cm", weight: "12–13 kg" },
    { age: "3–4y", height: "98–104 cm", weight: "15–17 kg" },
    { age: "5–6y", height: "110–116 cm", weight: "18–21 kg" },
    { age: "7–8y", height: "122–128 cm", weight: "23–26 kg" },
  ],
  note: "Measure height first — it is a far better guide than age. Between two sizes, size up.",
};
