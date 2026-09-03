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

/**
 * Read a configuration value, tolerating the way dashboards get filled in.
 *
 * `.env` files quote their values, so `EMAIL_FROM="Artistry <x@y.z>"` is
 * copied complete with quotes into a Vercel field, which stores them as part
 * of the value. Resend then rejects every message with a 422 on the `from`
 * field and no mail goes out at all. That happened, in production, to a real
 * booking.
 *
 * Nothing here is ever legitimately quoted, so the quotes are stripped and the
 * variable is named in a warning: it keeps working, and it says what to fix.
 */
function readEnv(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw) return undefined;

  const unquoted = raw.replace(/^(['"])([\s\S]*)\1$/, "$2").trim();

  if (unquoted !== raw) {
    console.warn(
      `[artistry:email] ${name} was wrapped in quotes and they have been stripped. Remove them where it is configured: the value is used verbatim.`,
    );
  }

  return unquoted || undefined;
}

export type Email = {
  to: string | string[];
  subject: string;
  /**
   * The plain-text alternative, always sent alongside the HTML.
   *
   * Not a fallback nobody sees: it is what a watch, a screen reader and a
   * filtered preview render, and a message with no text part scores worse with
   * spam filters.
   */
  text: string;
  html?: string;
  /** So hitting reply in the salon's inbox reaches the customer. */
  replyTo?: string;
};

/** Where the salon reads its mail. */
export function salonInbox(): string {
  return readEnv("ORDER_NOTIFICATION_EMAIL") ?? siteConfig.email;
}

function sender(): string {
  /**
   * Defaults to Resend's shared sandbox sender, which needs no domain.
   *
   * The trade is that Resend will only deliver from it to the address that
   * owns the API key. Set `EMAIL_REDIRECT_TO` alongside it, or every message
   * to a real customer is rejected. Replace both with a verified domain when
   * there is one.
   */
  return readEnv("EMAIL_FROM") ?? `${siteConfig.name} <onboarding@resend.dev>`;
}

/**
 * Where mail actually goes while there is no verified sending domain.
 *
 * `onboarding@resend.dev` may only deliver to the Resend account owner, so
 * without this every order would try to email a real customer and be refused —
 * an `email_error` on each order and no confirmation sent.
 *
 * Rather than let that fail, every message is redirected to one inbox with its
 * intended recipient stated in the subject and at the top of the body, so the
 * two emails an order produces are both visible and impossible to mistake for
 * live mail. This is the ordinary staging mail-catch pattern.
 *
 * Unset it the moment a domain is verified; nothing else has to change.
 */
function redirectTo(): string | null {
  return readEnv("EMAIL_REDIRECT_TO") ?? null;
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
  return `${readEnv("RESEND_BASE_URL") ?? "https://api.resend.com"}/emails`;
}

export async function sendEmail(email: Email): Promise<SendResult> {
  const apiKey = readEnv("RESEND_API_KEY");

  if (!apiKey) {
    // Local development and CI run without a key. Logging the whole body keeps
    // the flow testable offline rather than silently doing nothing.
    console.info(
      `[artistry:email] RESEND_API_KEY unset — not sending.\nTo: ${String(email.to)}\nSubject: ${email.subject}\n\n${email.text}`,
    );
    return { ok: true, skipped: true };
  }

  const intended = Array.isArray(email.to) ? email.to : [email.to];
  const override = redirectTo();

  // Say who it was for, in the subject and in the body. A redirected message
  // that looks like the real thing is worse than one that fails.
  const subject = override ? `[to: ${intended.join(", ")}] ${email.subject}` : email.subject;
  const notice = `Redirected. This was addressed to ${intended.join(", ")} and was sent here because no sending domain is verified yet.`;

  const text = override ? `[${notice}]\n\n${email.text}` : email.text;

  const html =
    override && email.html
      ? email.html.replace(
          /<body([^>]*)>/i,
          `<body$1><div style="background:#fff4d6;border-bottom:1px solid #e6d3a3;padding:10px 16px;font:13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#5c4813;">${notice}</div>`,
        )
      : email.html;

  try {
    const response = await fetch(endpoint(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender(),
        to: override ? [override] : intended,
        subject,
        text,
        ...(html ? { html } : {}),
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

/**
 * Turn a batch of send results into what belongs on the row.
 *
 * The distinction that matters is between *sent*, *failed*, and *never
 * attempted*. Treating a skipped send as a success stamped `email_sent_at` on
 * orders that were never emailed at all, so a production deployment missing
 * its API key would have looked, from the admin inbox, exactly like one that
 * was working.
 */
export function summariseSends(results: SendResult[]): {
  sentAt: string | null;
  error: string | null;
} {
  const errors = results
    .filter((result): result is { ok: false; error: string } => !result.ok)
    .map((result) => result.error);

  if (errors.length) {
    return { sentAt: null, error: errors.join(" | ").slice(0, 1000) };
  }

  if (results.length > 0 && results.every((result) => result.ok && result.skipped)) {
    return {
      sentAt: null,
      error: "Not sent: RESEND_API_KEY is not configured for this environment.",
    };
  }

  return { sentAt: new Date().toISOString(), error: null };
}
