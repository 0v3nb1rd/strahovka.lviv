/**
 * schema.org structured data for search engines and AI assistants. Built from the same data the
 * page renders, so the markup never claims what the page does not show.
 * `<` is escaped (Next.js JSON-LD guide): text from the DB must not be able to close the <script>.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
