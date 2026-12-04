// Dates on the public site: the agency's calendar day (Kyiv), the same on the server (UTC on Vercel)
// and in the browser, so server and client render the same text. No server imports.
const TIME_ZONE = 'Europe/Kyiv'

/** Calendar day for `<time dateTime>`: YYYY-MM-DD. */
export const isoDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

/** «2 грудня 2026 р.» */
export const longDay = (d: Date) =>
  d.toLocaleDateString('uk-UA', { timeZone: TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric' })

/** «02.12.2026» */
export const shortDay = (d: Date) =>
  d.toLocaleDateString('uk-UA', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric' })
