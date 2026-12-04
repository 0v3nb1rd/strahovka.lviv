// Shared pieces of the schema.org markup (components/JsonLd.tsx). No server imports.

export const SITE_URL = 'https://strahovka.lviv.ua'

/** Absolute address on the public site (canonical host, as metadataBase in the site layout). */
export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href

/**
 * The agency as provider, author and publisher. Only what the site states today; the legal name,
 * address and hours come with the owner's details, then as a full InsuranceAgency with this `@id`.
 */
export const organization = {
  '@type': 'InsuranceAgency',
  '@id': `${SITE_URL}/#org`,
  name: 'Strahovka.lviv',
  url: `${SITE_URL}/`,
}
