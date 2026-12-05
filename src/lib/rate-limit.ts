import { createHash } from 'node:crypto'
import type { NextApiRequest } from 'next'
import { sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import { rateLimit } from '@/db/schema'

// Limits for the site's public endpoints (likes, views, the lead form) in the same `rate_limits`
// table Better Auth uses (its keys are `<ip>|/path`, ours start with `site:`). Fixed window: for our
// keys `last_request` is the window start. Serverless memory does not survive between requests,
// hence the table. Limits are generous: mobile carriers put many people behind one address.

export const LIMITS = {
  like: { max: 20, windowMs: 10 * 60_000 },
  view: { max: 60, windowMs: 10 * 60_000 },
  lead: { max: 20, windowMs: 60 * 60_000 },
} as const

/** The client's address (Vercel puts it first in x-forwarded-for). */
export const clientIp = (req: NextApiRequest) =>
  (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() || req.socket.remoteAddress || ''

// Not the IP itself in the table: a salted hash is enough to count requests.
const keyFor = (kind: keyof typeof LIMITS, ip: string) =>
  `site:${kind}:${createHash('sha256')
    .update(`${process.env.BETTER_AUTH_SECRET ?? ''}|${ip}`)
    .digest('base64url')
    .slice(0, 32)}`

/** Counts one request; false when this client is over the limit for `kind`. One atomic statement. */
export async function allowRequest(kind: keyof typeof LIMITS, ip: string): Promise<boolean> {
  const { max, windowMs } = LIMITS[kind]
  const now = Date.now()
  const expired = sql`${rateLimit.lastRequest} < ${now - windowMs}`
  const [row] = await db
    .insert(rateLimit)
    .values({ key: keyFor(kind, ip), count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${expired} then ${now} else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count })
  return (row?.count ?? 1) <= max
}

/** Daily cleanup (cron): our windows older than a day. */
export async function deleteOldRateLimits() {
  await db.execute(
    sql`delete from ${rateLimit} where ${rateLimit.key} like 'site:%' and ${rateLimit.lastRequest} < ${
      Date.now() - 24 * 60 * 60_000
    }`
  )
}
