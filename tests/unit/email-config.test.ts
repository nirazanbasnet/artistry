import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sendEmail } from "@/lib/email";

/**
 * How the transport reads its configuration.
 *
 * A real booking was lost to this: `EMAIL_FROM` was pasted into a hosting
 * dashboard still wrapped in the quotes it carries inside a `.env` file, and
 * Resend rejected every message with a 422 on the `from` field. Nothing here is
 * ever legitimately quoted, so the quotes are stripped and the variable named
 * in a warning.
 */
const ORIGINAL = { ...process.env };

function captureRequest() {
  const calls: { url: string; body: Record<string, unknown> }[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: { body: string }) => {
      calls.push({ url: String(url), body: JSON.parse(init.body) });
      return { ok: true, status: 200, text: async () => "{}" } as Response;
    }),
  );

  return calls;
}

beforeEach(() => {
  process.env.RESEND_API_KEY = "test-key";
});

afterEach(() => {
  vi.unstubAllGlobals();
  process.env = { ...ORIGINAL };
});

describe("configuration that arrives quoted", () => {
  it("strips quotes from the sender rather than sending an invalid from", async () => {
    process.env.EMAIL_FROM = '"Artistry <onboarding@resend.dev>"';
    const calls = captureRequest();

    await sendEmail({ to: "a@b.co", subject: "s", text: "t" });

    expect(calls[0].body.from).toBe("Artistry <onboarding@resend.dev>");
  });

  it("strips quotes from the redirect target", async () => {
    process.env.EMAIL_FROM = "Artistry <onboarding@resend.dev>";
    process.env.EMAIL_REDIRECT_TO = '"owner@example.com"';
    const calls = captureRequest();

    await sendEmail({ to: "customer@example.com", subject: "s", text: "t" });

    expect(calls[0].body.to).toEqual(["owner@example.com"]);
    // The real recipient still has to be legible in the redirected copy.
    expect(calls[0].body.subject).toContain("customer@example.com");
  });

  it("leaves a correctly formatted value alone", async () => {
    process.env.EMAIL_FROM = "Artistry <orders@artistrysalon.com.np>";
    const calls = captureRequest();

    await sendEmail({ to: "a@b.co", subject: "s", text: "t" });

    expect(calls[0].body.from).toBe("Artistry <orders@artistrysalon.com.np>");
  });

  it("does not send at all when there is no key, and says so", async () => {
    delete process.env.RESEND_API_KEY;
    const calls = captureRequest();

    const result = await sendEmail({ to: "a@b.co", subject: "s", text: "t" });

    expect(calls).toHaveLength(0);
    expect(result).toEqual({ ok: true, skipped: true });
  });
});
