/**
 * Emits a JSON-LD block.
 *
 * `JSON.stringify` output is escaped before it reaches the DOM: a product name
 * containing `</script>` would otherwise close the tag early and inject the
 * rest of the payload as markup. Product copy comes from the CMS eventually,
 * so this is not hypothetical.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
