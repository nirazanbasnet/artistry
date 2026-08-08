export type FaqItem = { id: string; question: string; answer: string };

/**
 * Also the source for the FAQPage rich result — `src/lib/schema.ts` derives
 * the structured data from this array, so the markup cannot drift from what
 * is actually on the page.
 */
export const faqs: FaqItem[] = [
  {
    id: "faq-booking",
    question: "How do I book an appointment?",
    answer:
      "Send a request through the booking form with your preferred day and rough time, and we confirm by phone or Viber within a few hours. You can also call the salon directly during opening hours. Walk-ins are welcome for cuts and threading, but colour and bridal work need a slot.",
  },
  {
    id: "faq-walkins",
    question: "Do you take walk-ins?",
    answer:
      "Yes, for anything under an hour — men's cuts, fringe trims, threading and express clean-ups. Saturdays fill up by mid-morning, so a quick call ahead saves you a wait.",
  },
  {
    id: "faq-products",
    question: "What products do you use?",
    answer:
      "Ammonia-free colour and formaldehyde-free smoothing systems, plus sulphate-free retail care you can buy at the front desk. If you have a brand you already get on with, bring it and we will work with it.",
  },
  {
    id: "faq-unisex",
    question: "Is the salon really unisex?",
    answer:
      "It is. Men's grooming is a full service here, not a side counter — Prakash runs a dedicated barber chair with its own tools and its own price list. The nail and beauty rooms are open to everyone.",
  },
  {
    id: "faq-consult",
    question: "Can I bring a reference photo?",
    answer:
      "Please do. We will also tell you honestly if your hair will not get there in one sitting. Big colour changes are usually staged across two or three visits to keep the condition intact.",
  },
  {
    id: "faq-payment",
    question: "How does paying for an online order work?",
    answer:
      "Place the order on the site and we will email you back to arrange payment — eSewa, Khalti, bank transfer or cash on collection. Nothing is charged through the website itself. Orders over Rs. 3,000 deliver free inside Ring Road.",
  },
  {
    id: "faq-kids",
    question: "Do you cut children's hair?",
    answer:
      "We do, from about age three. It is charged at the men's or women's rate depending on the cut, and we keep the first visit short and low-pressure.",
  },
  {
    id: "faq-cancel",
    question: "What if I need to cancel?",
    answer:
      "Just let us know a few hours ahead and there is no charge. For bridal bookings the trial deposit is transferable to another date but not refundable.",
  },
];
