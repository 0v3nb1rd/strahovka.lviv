// URL slugs from Ukrainian titles: official transliteration (Cabinet of Ministers resolution 55,
// 2010), e.g. «Згода» → zghoda, «Єдиний» → yedynyi, «Київ» → kyiv. No dependency: the table is short.

const LETTERS: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ie',
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: 'iu',
  я: 'ia',
  // Russian letters that occur in old texts
  ы: 'y',
  э: 'e',
  ъ: '',
  ё: 'io',
}
// At the start of a word these are written differently.
const WORD_START: Record<string, string> = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' }
const APOSTROPHES = new Set(["'", '’', 'ʼ', '`'])
const isLetter = (ch: string | undefined) => !!ch && /[a-zа-яіїєґ]/.test(ch)

export const SLUG_MAX = 120

/** Lowercase latin slug: letters, digits and single dashes; '' if nothing transliterable is left. */
export function slugify(title: string): string {
  const text = title.toLowerCase()
  let out = ''
  let prev: string | undefined // previous character, apostrophes skipped (they are inside a word)
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (APOSTROPHES.has(ch)) continue
    if (ch === 'г' && prev === 'з') out += 'gh'
    else if (ch in LETTERS) out += !isLetter(prev) && ch in WORD_START ? WORD_START[ch] : LETTERS[ch]
    else out += /[a-z0-9]/.test(ch) ? ch : '-'
    prev = ch
  }
  return out.replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, SLUG_MAX).replace(/-$/, '')
}
