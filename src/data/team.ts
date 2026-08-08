export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Years in the chair, shown as a small stat on the card. */
  since: number;
  image: string;
};

export const team: TeamMember[] = [
  {
    id: "team-sabina",
    name: "Sabina Rai",
    role: "Founder · Senior Stylist",
    bio: "Trained in Delhi and Bangkok, back home since 2014. Colour corrections and the cuts nobody else will attempt.",
    since: 2014,
    image: "/images/salon/team-sabina.webp",
  },
  {
    id: "team-prakash",
    name: "Prakash Tamang",
    role: "Barber · Men's Grooming",
    bio: "Fades, beard architecture and a hot-towel finish. Twelve years and still early every morning.",
    since: 2013,
    image: "/images/salon/team-prakash.webp",
  },
  {
    id: "team-anita",
    name: "Anita Shrestha",
    role: "Nail Artist",
    bio: "Chrome, French and freehand detail. Sterilises everything twice and will tell you when a design will not last.",
    since: 2018,
    image: "/images/salon/team-anita.webp",
  },
  {
    id: "team-mina",
    name: "Mina Gurung",
    role: "Beauty Therapist",
    bio: "Facials matched to your skin on the day. Studied cosmetology in Pokhara, obsessive about patch tests.",
    since: 2017,
    image: "/images/salon/team-mina.webp",
  },
];
