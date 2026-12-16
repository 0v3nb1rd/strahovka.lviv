#!/usr/bin/env node
// One-off move of the blog into OvBi CMS, run once per database after `ovbi migrate --adopt` and
// `npm run db:migrate` (table post_stats). Copies, does not delete: `public.posts` stays until the
// clean-up step.
//
//   posts                → ovbi.contents + ovbi.content_translations (locale uk), SAME ids, so
//                          /blog/<category>/<slug>/ and every id-based link keep working
//   posts.category       → ovbi.categories (news, tips: same slugs, names from category_ua)
//   posts.image_url      → ovbi.media (storage 'public': the file stays in public/photos/…) + usage 'cover'
//   like_count, views    → public.post_stats
//
// Everything is written in one transaction that also checks the result (row counts, ids, slugs,
// statuses, counters) and rolls back on any difference.
//
// Usage:
//   node --env-file=.env.development.local scripts/cms-import.mjs --url-from NEW_DEV_DATABASE_URL --dry-run
//   node --env-file=.env.development.local scripts/cms-import.mjs --url-from NEW_DEV_DATABASE_URL
// The production database (host of DATABASE_URL in .env.local) also needs CONFIRM_PROD=yes.
import { readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { neon } from '@neondatabase/serverless'

const { values: args } = parseArgs({
  options: {
    'url-from': { type: 'string', default: 'DATABASE_URL' },
    'dry-run': { type: 'boolean', default: false },
    yes: { type: 'boolean', short: 'y', default: false },
  },
})

const TYPE = 'post'
const LOCALE = 'uk'
/** JSON-LD type per category, as the site renders it now (NewsArticle for news, Article otherwise). */
const SCHEMA_TYPE = { news: 'NewsArticle', tips: 'Article' }
const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
}

/** Width and height from the file header (JPEG, PNG, GIF, WebP); no image library needed. */
export function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47)
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  if (buf.toString('ascii', 0, 4) === 'GIF8') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) }
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16)
    if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break
      const marker = buf[i + 1]
      if (marker === 0xff) {
        i += 1
        continue
      }
      // SOF0…SOF15 except DHT (C4), JPG (C8) and DAC (CC) carry the frame size.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) }
      }
      i += 2 + buf.readUInt16BE(i + 2)
    }
  }
  throw new Error('unknown image format')
}

function productionHost() {
  try {
    const m = readFileSync('.env.local', 'utf8').match(/^DATABASE_URL\s*=\s*"?([^"\n]+)/m)
    return m ? new URL(m[1]).hostname : null
  } catch {
    return null
  }
}

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

const url = process.env[args['url-from']]
if (!url) fail(`${args['url-from']} is not set (pass --env-file to node).`)
const host = new URL(url).hostname
if (host === productionHost() && process.env.CONFIRM_PROD !== 'yes') {
  fail(`${host} is the production database: set CONFIRM_PROD=yes to import there.`)
}
const sql = neon(url)
console.log(`Database ${host}${args['dry-run'] ? ' (dry run: nothing is written)' : ''}`)

// --- What is there -------------------------------------------------------------------------------

const [state] = await sql`
  select
    to_regclass('ovbi.__migrations') is not null as cms,
    to_regclass('public.posts') is not null as posts,
    to_regclass('public.post_stats') is not null as stats,
    (select count(*)::int from pg_tables where schemaname = 'public' and tablename = 'users') as public_users`
if (!state.posts) fail('public.posts is not there: nothing to import.')
if (!state.cms) fail('The CMS tables are missing: run `npx ovbi migrate --adopt` first.')
if (state.public_users)
  fail('public.users is still there: the CMS did not adopt the auth tables (`ovbi migrate --adopt`).')
if (!state.stats) fail('public.post_stats is missing: run the site migrations (`npm run db:migrate`) first.')

const [taken] = await sql`
  select (select count(*)::int from ovbi.contents) as contents, (select count(*)::int from ovbi.categories) as categories,
    (select count(*)::int from ovbi.media) as media, (select count(*)::int from public.post_stats) as stats`
if (taken.contents || taken.categories || taken.media || taken.stats) {
  fail(
    `Already imported, or the CMS has data: contents ${taken.contents}, categories ${taken.categories}, media ${taken.media}, post_stats ${taken.stats}. ` +
      'Start again from a fresh copy of the database.'
  )
}

const posts = await sql`
  select p.id, p.slug, p.title, p.category, p.category_ua, p.status, p.author_id, p.image_url, p.thumbnail_url,
    p.short_text, p.full_text, p.like_count, p.views, u.id is not null as author_exists
  from public.posts p left join ovbi.users u on u.id = p.author_id
  order by p.id`

// --- Checks ----------------------------------------------------------------------------------------

const problems = []
const categories = new Map()
const covers = new Map()
for (const p of posts) {
  const label = `post ${p.id} (${p.slug})`
  if (!p.author_exists) problems.push(`${label}: author ${p.author_id} is not in ovbi.users`)
  if (!Object.hasOwn(SCHEMA_TYPE, p.category ?? '')) problems.push(`${label}: unknown category "${p.category}"`)
  else if (!categories.has(p.category)) categories.set(p.category, p.category_ua?.trim() || p.category)
  else if (p.category_ua && categories.get(p.category) !== p.category_ua.trim()) {
    problems.push(
      `${label}: category "${p.category}" is named "${p.category_ua}" here and "${categories.get(p.category)}" elsewhere`
    )
  }
  if (!['draft', 'published'].includes(p.status)) problems.push(`${label}: status "${p.status}"`)
  if (/[<>]/.test(p.title) || /&[#\w]+;/.test(p.title))
    problems.push(`${label}: the title has HTML; the CMS keeps titles as text`)
  if (/<img\b/i.test(p.full_text ?? ''))
    problems.push(`${label}: images inside the text are not handled by this script`)
  const cover = p.image_url || p.thumbnail_url
  if (cover) {
    if (!/^\/[\w./-]+$/.test(cover) || cover.includes('..')) {
      problems.push(`${label}: cover "${cover}" is not a file path of this site`)
      continue
    }
    if (p.thumbnail_url && p.image_url && p.thumbnail_url !== p.image_url) {
      problems.push(`${label}: thumbnail ${p.thumbnail_url} differs from image ${p.image_url}; the CMS has one cover`)
    }
    const key = cover.slice(1)
    if (!covers.has(key)) {
      try {
        const file = join('public', key)
        const mime = MIME[extname(key).toLowerCase()]
        if (!mime) throw new Error('not an image type the CMS accepts')
        covers.set(key, { key, mime, size: statSync(file).size, ...imageSize(readFileSync(file)) })
      } catch (error) {
        problems.push(`${label}: cover public/${key}: ${error.message}`)
      }
    }
  }
}
if (problems.length) fail(`Cannot import:\n${problems.map((p) => `  - ${p}`).join('\n')}`)

const categoryRows = [...categories].map(([slug, name], i) => ({ id: i + 1, slug, name }))
const mediaRows = [...covers.values()].map((m, i) => ({ id: i + 1, ...m }))
const published = posts.filter((p) => p.status === 'published').length

console.log(
  `\nPosts: ${posts.length} (${published} published, ${posts.length - published} drafts), ids ${posts.map((p) => p.id).join(', ')}`
)
console.log(`Categories: ${categoryRows.map((c) => `${c.slug} "${c.name}"`).join(', ')}`)
console.log('Covers (public files, registered in the media library):')
for (const m of mediaRows) console.log(`  /${m.key}  ${m.mime} ${m.width}×${m.height} ${(m.size / 1024).toFixed(0)} KB`)
console.log(
  `Likes ${posts.reduce((s, p) => s + p.like_count, 0)}, views ${posts.reduce((s, p) => s + p.views, 0)} → public.post_stats`
)
if (args['dry-run']) process.exit(0)

if (!args.yes) {
  if (!process.stdin.isTTY) fail('Not a terminal: pass --yes to import without confirmation.')
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = (await rl.question(`\nImport into ${host}? (y/N) `)).trim()
  rl.close()
  if (!/^y(es)?$/i.test(answer)) fail('Cancelled.')
}

// --- Import, one transaction ----------------------------------------------------------------------

// Timestamps in public.posts are UTC in `timestamp without time zone`; the CMS uses timestamptz.
const utc = (column) => sql.unsafe(`(${column} at time zone 'UTC')`)

const queries = [
  ...categoryRows.flatMap((c) => [
    sql`insert into ovbi.categories (id, type) values (${c.id}, ${TYPE})`,
    sql`insert into ovbi.category_translations (category_id, type, locale, name, slug) values (${c.id}, ${TYPE}, ${LOCALE}, ${c.name}, ${c.slug})`,
  ]),
  ...mediaRows.map(
    (m) => sql`insert into ovbi.media (id, storage, key, mime, size, width, height)
      values (${m.id}, 'public', ${m.key}, ${m.mime}, ${m.size}, ${m.width}, ${m.height})`
  ),
  sql`insert into ovbi.contents (id, type, author_id, category_id, cover_media_id, schema_type, created_at)
    select p.id, ${TYPE}, p.author_id, ct.category_id, m.id,
      case p.category when 'news' then ${SCHEMA_TYPE.news} else ${SCHEMA_TYPE.tips} end,
      coalesce(${utc('p.created_at')}, now())
    from public.posts p
      join ovbi.category_translations ct on ct.type = ${TYPE} and ct.locale = ${LOCALE} and ct.slug = p.category
      left join ovbi.media m on m.storage = 'public' and m.key = ltrim(coalesce(nullif(p.image_url, ''), nullif(p.thumbnail_url, '')), '/')`,
  sql`insert into ovbi.content_translations (content_id, type, locale, title, slug, excerpt, content, status, published_at, updated_at)
    select id, ${TYPE}, ${LOCALE}, title, slug, nullif(btrim(short_text), ''), nullif(full_text, ''), status,
      case when status = 'published' then coalesce(${utc('created_at')}, now()) end,
      coalesce(${utc('updated_at')}, ${utc('created_at')}, now())
    from public.posts`,
  sql`insert into ovbi.media_usages (media_id, content_id, field)
    select cover_media_id, id, 'cover' from ovbi.contents where cover_media_id is not null`,
  sql`insert into public.post_stats (content_id, like_count, views) select id, like_count, views from public.posts`,
  // New rows continue after the imported ids.
  sql`select setval(pg_get_serial_sequence('ovbi.contents', 'id'), greatest((select max(id) from ovbi.contents), 1))`,
  sql`select setval(pg_get_serial_sequence('ovbi.categories', 'id'), greatest((select max(id) from ovbi.categories), 1))`,
  sql`select setval(pg_get_serial_sequence('ovbi.media', 'id'), greatest((select max(id) from ovbi.media), 1))`,
  // The check: any difference raises and rolls the whole import back.
  sql.query(`do $check$
    declare differences int;
    begin
      select count(*) into differences from public.posts p
        full join ovbi.contents c on c.id = p.id
        left join ovbi.content_translations t on t.content_id = c.id and t.locale = '${LOCALE}'
        left join ovbi.category_translations ct on ct.category_id = c.category_id and ct.locale = '${LOCALE}'
        left join public.post_stats s on s.content_id = c.id
      where p.id is null or c.id is null or t.content_id is null
        or t.slug <> p.slug or t.title <> p.title or t.status <> p.status or ct.slug <> p.category
        or (t.status = 'published') <> (t.published_at is not null)
        or s.like_count <> p.like_count or s.views <> p.views
        or (coalesce(nullif(p.image_url, ''), nullif(p.thumbnail_url, ''), '') <> '') <> (c.cover_media_id is not null);
      if differences > 0 then
        raise exception 'import check failed: % post(s) differ from public.posts', differences;
      end if;
      if (select count(*) from ovbi.content_translations) <> (select count(*) from public.posts) then
        raise exception 'import check failed: translation count differs';
      end if;
    end
  $check$`),
]

try {
  await sql.transaction(queries)
} catch (error) {
  fail(`Import failed, nothing was written: ${error.message}`)
}

const [after] = await sql`
  select (select count(*)::int from ovbi.contents) as contents,
    (select count(*)::int from ovbi.content_translations where status = 'published') as published,
    (select count(*)::int from ovbi.categories) as categories,
    (select count(*)::int from ovbi.media) as media,
    (select count(*)::int from ovbi.media_usages) as usages,
    (select coalesce(sum(like_count), 0)::int from public.post_stats) as likes,
    (select coalesce(sum(views), 0)::int from public.post_stats) as views`
console.log(
  `\nImported: ${after.contents} posts (${after.published} published), ${after.categories} categories, ` +
    `${after.media} media, ${after.usages} cover usages, likes ${after.likes}, views ${after.views}.`
)
