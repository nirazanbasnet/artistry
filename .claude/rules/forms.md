# Forms

One form today — the document request at `/documents` — but these rules apply
to any that follow.

## Validation

1. **One validator, two callers.** `src/lib/validation.ts` is dependency-free
   and imported by both the client component and the route handler. Never write
   a second set of rules for the server; they will drift.
2. **Client validation is a convenience, not a control.** The route handler
   re-validates every request and narrows the payload with `coerceRequest`
   before touching it. Assume the client was bypassed.
3. **Validate on blur, re-validate on change — but only after first blur.**
   Nobody wants an error before they have finished the first word.
4. **On failed submit, move focus to the first invalid field.** A keyboard user
   who cannot see the summary must still be taken to the problem.
5. **Errors are wired up, not just painted:** `aria-invalid` on the control,
   `aria-describedby` pointing at the message, `role="alert"` on the message.

## Captcha

- Turnstile when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set; the built-in mock
  widget otherwise, so the flow is testable offline and in CI.
- The server accepts `mock-captcha:` tokens **only** while
  `TURNSTILE_SECRET_KEY` is unset, and rejects them outright once it is set.
  Fail closed, never open.
- The captcha token is proof of a human, not data — strip it before forwarding
  the lead.

## Accessible names must be stable

A control's accessible name must not change with its state — put state in
`aria-checked` / `aria-expanded` and announce progress from a `role="status"`
region. A name that changes under you is a name assistive tech loses track of,
and it silently breaks every name-based test query. Both the captcha widget and
the mobile menu toggle were fixed for exactly this.

## Secrets

Server-only values (`LEAD_API_TOKEN`, `TURNSTILE_SECRET_KEY`) must never gain a
`NEXT_PUBLIC_` prefix — that would inline them into the client bundle. Only the
Turnstile *site* key and the document URL are public.
