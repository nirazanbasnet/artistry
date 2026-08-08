export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  /** Shown small under the name — what they came in for. */
  context: string;
};

export const testimonials: Testimonial[] = [
  {
    id: "t-1",
    quote:
      "It is rare to find a salon that feels this calm and still sends you out looking this sharp. Nobody hovered, nobody upsold.",
    author: "Rojina M.",
    context: "Cut & balayage",
  },
  {
    id: "t-2",
    quote:
      "I went in with a screenshot and low expectations. Sabina talked me down to something that actually suits my face and I have never had more compliments.",
    author: "Aayush K.",
    context: "Colour correction",
  },
  {
    id: "t-3",
    quote:
      "My gel pedicure lasted five weeks. The quiet corner at the back made it feel like more than just a service.",
    author: "Sunita P.",
    context: "Gel pedicure",
  },
  {
    id: "t-4",
    quote:
      "First place in Kathmandu where a men's cut did not feel like an afterthought. Prakash takes his time and the fade is exact.",
    author: "Bibek T.",
    context: "Men's cut & beard",
  },
  {
    id: "t-5",
    quote:
      "Booked a bridal trial three months out. They kept notes, remembered every detail on the day, and finished ahead of schedule.",
    author: "Pratima S.",
    context: "Bridal package",
  },
  {
    id: "t-6",
    quote:
      "I have sensitive skin and have reacted to facials before. Mina patch-tested everything and walked me through each step.",
    author: "Nisha B.",
    context: "Signature facial",
  },
];
