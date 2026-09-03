import { siteConfig } from "@/config/site";

/**
 * HTML email primitives.
 *
 * Email is not the web. Gmail, Outlook and Apple Mail between them strip
 * `<style>` blocks, ignore flexbox and grid, and reset margins unpredictably,
 * so everything here is tables with inline styles and a 600px ceiling. That is
 * not nostalgia; it is the only thing that renders the same in all three.
 *
 * Every message also ships a plain-text alternative. The text part is not a
 * fallback nobody sees: it is what a screen reader, a watch, and a filtered
 * preview pane show, and it is what the salon reads on a phone between
 * clients.
 *
 * Colours mirror the salon's own tokens rather than importing them, because a
 * mail client cannot resolve a CSS custom property.
 */
const INK = "#16181a";
const MUTED = "#585c5e";
const TEAL = "#0e5750";
const GROUND = "#f3f3f1";
const CARD = "#ffffff";
const LINE = "#dcdcd8";
const WASH = "#f0f2f1";

/** System stack: a webfont in email either fails to load or costs a round trip. */
const SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/**
 * Escape anything a member of the public typed.
 *
 * Customer names, addresses, order notes and contact messages all land in this
 * markup. Without this, a message body containing a tag would render as markup
 * inside the salon's inbox — and an inbox is exactly where someone reads
 * quickly and trusts what they see.
 */
export function esc(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
  );
}

/** A label/value line. `strong` is for the one figure that matters most. */
export function row(label: string, value: string, options: { strong?: boolean } = {}) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid ${LINE};color:${MUTED};font-size:14px;vertical-align:top;width:38%;">${esc(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid ${LINE};color:${INK};font-size:${options.strong ? "16px" : "14px"};font-weight:${options.strong ? 600 : 400};vertical-align:top;">${value}</td>
    </tr>`;
}

/** A tappable value. Phone numbers and addresses are what the salon acts on. */
export function link(href: string, text: string) {
  return `<a href="${esc(href)}" style="color:${TEAL};text-decoration:none;font-weight:500;">${esc(text)}</a>`;
}

export function table(rows: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${rows}</table>`;
}

/**
 * The page around a message.
 *
 * `preheader` is the grey line a client shows beside the subject in the list
 * view. Left unset it picks up whatever text comes first, which is usually the
 * brand name repeated — a wasted second chance to say what arrived.
 */
export function shell({
  title,
  preheader,
  intro,
  reference,
  content,
  action,
}: {
  title: string;
  preheader: string;
  intro?: string;
  reference?: string;
  content: string;
  action?: string;
}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:${GROUND};">
<div style="display:none;font-size:1px;color:${GROUND};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${esc(preheader)}</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${GROUND};padding:24px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background:${CARD};border:1px solid ${LINE};border-radius:10px;overflow:hidden;">

        <tr>
          <td style="padding:24px 28px 0 28px;font-family:${SANS};">
            <p style="margin:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};">${esc(siteConfig.name)}</p>
            <h1 style="margin:10px 0 0 0;font-family:${SANS};font-size:22px;line-height:1.25;font-weight:600;color:${INK};">${esc(title)}</h1>
            ${
              reference
                ? `<p style="margin:12px 0 0 0;"><span style="display:inline-block;background:${WASH};border:1px solid ${LINE};border-radius:6px;padding:6px 10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;color:${INK};">${esc(reference)}</span></p>`
                : ""
            }
            ${
              intro
                ? `<p style="margin:16px 0 0 0;font-size:15px;line-height:1.6;color:${MUTED};">${intro}</p>`
                : ""
            }
          </td>
        </tr>

        <tr>
          <td style="padding:20px 28px 4px 28px;font-family:${SANS};">${content}</td>
        </tr>

        ${
          action
            ? `<tr><td style="padding:8px 28px 24px 28px;font-family:${SANS};">${action}</td></tr>`
            : `<tr><td style="padding:0 28px 24px 28px;"></td></tr>`
        }

        <tr>
          <td style="padding:18px 28px;background:${WASH};border-top:1px solid ${LINE};font-family:${SANS};">
            <p style="margin:0;font-size:13px;color:${MUTED};line-height:1.6;">
              ${esc(siteConfig.legalName)}<br>
              ${esc(siteConfig.address.street)}, ${esc(siteConfig.address.locality)}<br>
              ${link(siteConfig.phoneHref, siteConfig.phone)}
            </p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** A prominent next step. One per message; two buttons is two decisions. */
export function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="background:${INK};border-radius:6px;">
      <a href="${esc(href)}" style="display:inline-block;padding:11px 20px;font-family:${SANS};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${esc(label)}</a>
    </td>
  </tr></table>`;
}

export const palette = { INK, MUTED, TEAL, LINE, WASH, SANS };
