// Shared layout of the link preview images (opengraph-image.tsx in the site's route segments).
// Text is set in the font bundled with next/og (Geist), which covers Ukrainian.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

const BRAND = '#31A3DD' // tailwind.config.js: primary
const HIGHLIGHT = '#fee440' // tailwind.config.js: secondary

// The wordmark with the umbrella (740×264; the site's link image before these cards). Read once per
// server process, not per image.
const logo = readFile(join(process.cwd(), 'src/assets/img/og-logo.png'), 'base64').then(
  (b) => `data:image/png;base64,${b}`
)

// Long titles are cut at a word, so the card never overflows.
function shorten(text: string, max: number) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ') > max * 0.6 ? cut.lastIndexOf(' ') : max).trimEnd()}…`
}

/** The site's own card: pages without an image of their own, and a missing service or article. */
export const siteOgImage = () => ogImage({ title: 'Страхування у Львові: автоцивілка, Зелена карта, КАСКО' })

/** Card with the logo, an optional label (category of the page) and the page's title. */
export async function ogImage({ label, title }: { label?: string; title: string }) {
  const text = shorten(title, 110)
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px',
          background: '#ffffff',
          borderTop: `16px solid ${BRAND}`,
          color: '#262625',
        }}
      >
        {/* The wordmark has a white margin of its own: pull it in line with the text below. */}
        <div style={{ display: 'flex', marginLeft: -34 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og, not HTML */}
          <img src={await logo} width={370} height={132} alt="" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {label && (
            <div
              style={{
                display: 'flex',
                alignSelf: 'flex-start',
                padding: '8px 24px',
                borderRadius: 999,
                background: HIGHLIGHT,
                fontSize: 30,
              }}
            >
              {label}
            </div>
          )}
          <div style={{ fontSize: text.length > 60 ? 56 : 68, lineHeight: 1.15, color: '#1f2937' }}>{text}</div>
        </div>

        <div style={{ fontSize: 30, color: '#4b5563' }}>strahovka.lviv.ua</div>
      </div>
    ),
    ogSize
  )
}
