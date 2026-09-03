import { describe, expect, it } from "vitest";

import {
  bookingSalonEmail,
  orderCustomerEmail,
  orderSalonEmail,
  type OrderEmailData,
} from "@/lib/email-templates";
import { summariseSends } from "@/lib/email";
import { siteConfig } from "@/config/site";

/**
 * Content invariants a proofreader cannot catch.
 *
 * The checkout says in three places that placing an order does not charge you.
 * An email that quietly implied otherwise would undo all of it, and nobody
 * reviewing a template diff would necessarily notice.
 */

const order: OrderEmailData = {
  reference: "ORD-7QK3M2",
  brand: "salon",
  name: "Asha Shrestha",
  phone: "9801234567",
  email: "asha@example.com",
  delivery: "delivery",
  address: "Jhamsikhel, near the bakery",
  notes: "Please call before delivery",
  subtotal: 4950,
  lines: [
    { name: "Bond Repair Shampoo", price: 1650, quantity: 2, variant: { Size: "300ml" } },
    { name: "Deep Repair Mask", price: 1650, quantity: 1, variant: null },
  ],
};

describe("the customer's order email", () => {
  const email = orderCustomerEmail(order);

  it("says plainly that nothing has been charged", () => {
    expect(email.text).toMatch(/have not been charged/i);
  });

  it("names every payment method the salon actually accepts", () => {
    for (const method of ["eSewa", "Khalti", "bank transfer", "cash"]) {
      expect(email.text).toContain(method);
    }
  });

  it("carries the reference in both the subject and the body", () => {
    expect(email.subject).toContain(order.reference);
    expect(email.text).toContain(order.reference);
  });

  it("totals in whole rupees with lakh grouping, matching the site", () => {
    expect(email.text).toContain("Rs. 4,950");
  });

  it("gives the delivery address back when there is one", () => {
    expect(email.text).toContain(order.address!);
  });

  it("gives the salon's address instead when collecting", () => {
    const pickup = orderCustomerEmail({ ...order, delivery: "pickup" });

    expect(pickup.text).toContain(siteConfig.address.street);
    expect(pickup.text).not.toContain(order.address!);
  });
});

describe("the salon's order email", () => {
  const email = orderSalonEmail(order);

  it("leads with everything needed to fulfil and get paid", () => {
    for (const detail of [order.reference, order.name, order.phone, order.email]) {
      expect(email.text).toContain(detail);
    }
  });

  it("shows each line at its line total, with the variant", () => {
    expect(email.text).toContain("2 × Bond Repair Shampoo (Size: 300ml): Rs. 3,300");
    expect(email.text).toContain("1 × Deep Repair Mask: Rs. 1,650");
  });

  it("drops the notes line entirely when there are none", () => {
    expect(orderSalonEmail({ ...order, notes: undefined }).text).not.toContain("Notes:");
  });

  it("names the storefront, so the salon knows which counter to pick from", () => {
    expect(orderSalonEmail({ ...order, brand: "blingg" }).text).toMatch(/Blingg/);
  });
});

describe("the salon's booking email", () => {
  it("names the service rather than its id", () => {
    const email = bookingSalonEmail({
      reference: "ART-7QK3M2",
      name: "Asha Shrestha",
      phone: "9801234567",
      serviceName: "Women's cut & style",
      date: "2026-09-12",
      time: "morning",
    });

    // Nobody should have to decode `svc-hair-cut-women` over the phone.
    expect(email.subject).toContain("Women's cut & style");
    expect(email.text).toContain("Women's cut & style");
    expect(email.text).not.toContain("svc-");
    // And the date reads as a date, not an ISO string.
    expect(email.text).toContain("Sat, 12 Sept 2026");
  });
});

describe("summariseSends", () => {
  it("records a real send", () => {
    const { sentAt, error } = summariseSends([{ ok: true }, { ok: true }]);

    expect(sentAt).not.toBeNull();
    expect(error).toBeNull();
  });

  it("does not claim a skipped send went out", () => {
    // The failure this prevents: a deployment with no API key looked, from the
    // admin inbox, exactly like one that was emailing customers correctly.
    const { sentAt, error } = summariseSends([
      { ok: true, skipped: true },
      { ok: true, skipped: true },
    ]);

    expect(sentAt).toBeNull();
    expect(error).toMatch(/RESEND_API_KEY/);
  });

  it("reports every failure and marks nothing as sent", () => {
    const { sentAt, error } = summariseSends([
      { ok: false, error: "422 bad from" },
      { ok: false, error: "403 recipient not allowed" },
    ]);

    expect(sentAt).toBeNull();
    expect(error).toContain("422 bad from");
    expect(error).toContain("403 recipient not allowed");
  });

  it("treats a partial failure as a failure", () => {
    const { sentAt, error } = summariseSends([{ ok: true }, { ok: false, error: "boom" }]);

    expect(sentAt).toBeNull();
    expect(error).toBe("boom");
  });
});
