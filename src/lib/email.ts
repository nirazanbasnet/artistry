import "server-only";

import { siteConfig } from "@/config/site";

/**
 * Transactional email, over the Resend REST API.
 *
 * `fetch` rather than the SDK: this is one POST, and a dependency that ships
 * its own retry and telemetry is not worth adding for it.
 *
 * `sendEmail` never throws. Every caller here has already committed a row to
 * the database before it gets this far, and an order that exists must not be
 * reported as a failure because a third-party mail API had a bad minute. The
 * result is recorded on the row instead, where the admin inbox can show it.
 */

export type SendResult =
  | { ok: true; skipped?: boolean }
  | { ok: false; error: string };

export type Email = {
  to: string | string[];
  subject: string;
  text: string;
  /** So hitting reply in the salon's inbox reaches the customer. */
  replyTo?: string;
};

/** Where the salon reads its mail. */
export function salonInbox(): string {
  return process.env.ORDER_NOTIFICATION_EMAIL ?? siteConfig.email;
}

function sender(): string {
  // Must be a verified domain in Resend, or every send is rejected.
  return process.env.EMAIL_FROM ?? `${siteConfig.name} <onboarding@resend.dev>`;
}

/**
 * Resend's endpoint, overridable so the integration can be tested.
 *
 * Without this the only way to prove the request Resend receives is correct is
 * to send real mail to a real inbox on every run. `tests/e2e/email.spec.ts`
 * points this at a local server and asserts the exact payload. Unset in every
 * real environment, which is the only place it should ever be set.
 */
function endpoint(): string {
  return `${process.env.RESEND_BASE_URL ?? "https://api.resend.com"}/emails`;
}

export async function sendEmail(email: Email): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    // Local development and CI run without a key. Logging the whole body keeps
    // the flow testable offline rather than silently doing nothing.
    console.info(
      `[artistry:email] RESEND_API_KEY unset — not sending.\nTo: ${String(email.to)}\nSubject: ${email.subject}\n\n${email.text}`,
    );
    return { ok: true, skipped: true };
  }

  try {
    const response = await fetch(endpoint(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender(),
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return { ok: false, error: `${response.status} ${detail}`.slice(0, 500) };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unknown transport error",
    };
  }
}
