import { KANJI_WORDS } from '../../data/words/kanjiWords'
import { GLOSSARY } from '../../data/words/glossary'
import { EXTRA_KANJI, KANJI } from '../../data/words/kanji'
import type { KanjiEntry } from '../../data/types'
import { VOCAB } from '../../data/words/vocab'
import { SNOW } from '../../data/snow'
import { matchCounter } from './counters'

// ---------------------------------------------------------------------------
// A small dictionary that also splits text into words, always taking the longest match.
// It knows the vocab list plus extra words from the passages. For anything else
// it falls back to single kanji, so you can always look up something.
// ---------------------------------------------------------------------------

/** 5 / 4 / 3 = on the N5 / N4 / N3 list, 2 = above N3 (not on any list) */
type WLevel = 2 | 3 | 4 | 5

export interface DictWord {
  /** dictionary form, as it's written */
  w: string
  /** how the dictionary form is read */
  r: string
  m: string
  /** 5 / 4 / 3 = its kanji are on the N5 / N4 / N3 lists; 2 = above N3 */
  l: WLevel
  /** the level of its kanji, when that's different from the word's own */
  k?: WLevel
}

export interface Seg {
  text: string
  /** the word we matched (not there for plain kana or punctuation) */
  word?: DictWord
  /** how exactly `text` is read, if we know */
  reading?: string
  /** just the kanji, when no word matched */
  kanji?: Omit<KanjiEntry, 'l'> & { l: WLevel }
}

export const HAS_KANJI = /[一-龯々〆ヵヶ]/
const isKana = (c: string) => /[ぁ-ゖー]/.test(c)

interface Key {
  word: DictWord
  reading: string
}

const KANJI_BY = new Map(KANJI.map((k) => [k.k, k]))
/** kanji that aren't on any list, so the card can still explain them */
const EXTRA_BY = new Map(EXTRA_KANJI.map((k) => [k.k, { ...k, l: 2 as const }]))
export const kanjiInfo = (k: string) => KANJI_BY.get(k) ?? EXTRA_BY.get(k)

const KEYS = new Map<string, Key>()
let maxLen = 1

function add(key: string, k: Key) {
  if (!HAS_KANJI.test(key) || KEYS.has(key)) return
  KEYS.set(key, k)
  maxLen = Math.max(maxLen, key.length)
}

/** The highest list any of its kanji is on (5 → 4 → 3). 2 means one of them is above N3. */
function levelOf(w: string): WLevel {
  let l: WLevel = 5
  for (const ch of w) {
    if (!/[一-龯]/.test(ch)) continue
    const k = KANJI_BY.get(ch)
    if (!k) return 2
    if (k.l < l) l = k.l
  }
  return l
}

let ALL: DictWord[] = []

function build() {
  // words from the ski page. If it's all kana, that's the reading too
  const snow = SNOW.flatMap((g) => g.items).map(([w, r, , m]) => ({ w, r: /^[ァ-ヺー]+$/.test(w) ? w : r, m, l: levelOf(w) }))
  const words: DictWord[] = (ALL = [...GLOSSARY.map((g) => ({ ...g, l: levelOf(g.w) })), ...VOCAB.map((v) => ({ ...v, l: v.l as WLevel, k: levelOf(v.w) })), ...snow])
  // full words first, so they win over stems
  for (const w of words) add(w.w, { word: w, reading: w.r })
  for (const w of words) {
    // Words that change their ending (食べる, 書く, 高い, 静かな…) also match without the last kana,
    // so 食べました, 書いて and 高くて still find them.
    const last = w.w.at(-1)!
    if (w.w.length > 1 && isKana(last) && w.r.endsWith(last)) add(w.w.slice(0, -1), { word: w, reading: w.r.slice(0, -1) })
  }
}
build()

/** 来る changes its reading: 来ます/来て/来た → き, 来ない → こ, 来る → く. */
function fixKuru(text: string, reading: string, next: string) {
  if (text !== '来' || reading !== 'く') return reading
  if (/[まてたよ]/.test(next)) return 'き'
  if (/[なさられ]/.test(next)) return 'こ'
  return 'く'
}

const WEEKDAY: Record<string, [string, string]> = {
  月: ['げつ', 'Monday (short for 月曜日)'],
  火: ['か', 'Tuesday (short for 火曜日)'],
  水: ['すい', 'Wednesday (short for 水曜日)'],
  木: ['もく', 'Thursday (short for 木曜日)'],
  金: ['きん', 'Friday (short for 金曜日)'],
  土: ['ど', 'Saturday (short for 土曜日)'],
  日: ['にち', 'Sunday (short for 日曜日)'],
}

const cache = new Map<string, Seg[]>()

/** Splits text into words and leftovers. The longest match wins. */
export function tokenize(text: string): Seg[] {
  const hit = cache.get(text)
  if (hit) return hit
  const out: Seg[] = []
  let plain = ''
  const flush = () => {
    if (plain) out.push({ text: plain })
    plain = ''
  }
  let i = 0
  while (i < text.length) {
    // numbers + counters: 10時, 三人, 14日, 1,000円
    if (/[0-9０-９一二三四五六七八九十]/.test(text[i]) && !/[0-9０-９一二三四五六七八九十,，]/.test(text[i - 1] ?? '')) {
      const c = matchCounter(text, i)
      if (c) {
        flush()
        out.push({ text: c.text, reading: c.reading, word: { w: c.text, r: c.reading, m: c.meaning, l: 5 } })
        i += c.text.length
        continue
      }
    }
    // days of the week in schedules: （月）, 月・水, 土・日
    const wd = WEEKDAY[text[i]]
    if (wd && (/[（(・]/.test(text[i - 1] ?? '') || /^[・）)]/.test(text[i + 1] ?? '') || /^[ 　]+[0-9０-９]/.test(text.slice(i + 1)))) {
      flush()
      out.push({ text: text[i], reading: wd[0], word: { w: text[i], r: wd[0], m: wd[1], l: 5 } })
      i++
      continue
    }
    if (!HAS_KANJI.test(text[i])) {
      plain += text[i++]
      continue
    }
    let found: Key | undefined
    let len = 0
    for (let n = Math.min(maxLen, text.length - i); n >= 1; n--) {
      const k = KEYS.get(text.slice(i, i + n))
      if (k) {
        found = k
        len = n
        break
      }
    }
    flush()
    if (found) {
      const t = text.slice(i, i + len)
      out.push({ text: t, word: found.word, reading: fixKuru(t, found.reading, text[i + len] ?? '') })
      i += len
    } else {
      // no word, so go one kanji at a time (and keep 々 with its kanji)
      const n = text[i + 1] === '々' ? 2 : 1
      out.push({ text: text.slice(i, i + n), kanji: kanjiInfo(text[i]) })
      i += n
    }
  }
  flush()
  cache.set(text, out)
  return out
}

/**
 * Lines the reading up with the text so furigana only sits over the kanji:
 * ("食べ", "たべ") → [["食","た"],["べ",""]].
 */
export function rubyParts(text: string, reading?: string): [string, string][] {
  if (!reading) return [[text, '']]
  // kana doesn't need furigana, katakana included (リフト券)
  const kana = (c: string) => /[ぁ-ゖァ-ヺー]/.test(c)
  const runs = text.match(/[ぁ-ゖァ-ヺー]+|[^ぁ-ゖァ-ヺー]+/g) ?? [text]
  const re = new RegExp('^' + runs.map((r) => (kana(r[0]) ? `(${r})` : '(.+?)')).join('') + '$')
  const m = reading.match(re)
  if (!m) return [[text, reading]]
  return runs.map((r, i) => [r, kana(r[0]) ? '' : m[i + 1]])
}

/** How a few pieces read together. If there's a kanji we can't read, undefined. */
export function readingOf(segs: Seg[]): string | undefined {
  let s = ''
  for (const g of segs) {
    if (g.reading) s += g.reading
    else if (!HAS_KANJI.test(g.text)) s += g.text
    else return undefined
  }
  return s
}

/** The dictionary entry for a whole phrase, if there is one. */
export function lookupPhrase(text: string): DictWord | undefined {
  const k = KEYS.get(text)
  return k && k.word.w === text ? k.word : undefined
}

/** A few common words with this kanji, for flashcards and the card. N5 first, then short ones. */
export function examplesFor(k: string, n = 3, skip?: string): DictWord[] {
  const seen = new Set<string>()
  return ALL.filter((w) => w.w.includes(k) && w.w !== skip && !(w.w.endsWith('する') && KEYS.has(w.w.slice(0, -2))) && !seen.has(w.w) && seen.add(w.w))
    .sort((a, b) => b.l - a.l || a.w.length - b.w.length)
    .slice(0, n)
}

/** Every word we have with this kanji: N5 first, then N4, then above. Short ones first. */
export function wordsWith(k: string): DictWord[] {
  const seen = new Set<string>()
  return [...ALL, ...KANJI_WORDS].filter((w) => w.w.includes(k) && !(w.w.endsWith('する') && KEYS.has(w.w.slice(0, -2))) && !seen.has(w.w) && seen.add(w.w)).sort(
    (a, b) => b.l - a.l || a.w.length - b.w.length,
  )
}

// ---------------------------------------------------------------------------
// Kana lookups for the hover card: words normally written in kana (ください, ちょっと, あります…)
// and kanji words spelled in kana (たべます).
// ---------------------------------------------------------------------------

interface KanaKey {
  word: DictWord
  /** 2 = normally written in kana, 1 = a kanji word spelled in kana (loses to a 2) */
  p: 1 | 2
}
let KANA: Map<string, KanaKey> | null = null
let kanaMax = 2
const ALL_KANA = /^[ぁ-ゖァ-ヺー]+$/

/** A few stems for a word written in kana, so ありました, つかって and おおきくて still match. */
function kanaForms(w: string): string[] {
  const out = [w]
  const last = w.at(-1)!
  const body = w.slice(0, -1)
  if (w.length < 2) return out
  if (last === 'い') out.push(body + 'く', body + 'かっ', body + 'け')
  const I: Record<string, string> = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' }
  const TE: Record<string, string> = { う: 'っ', つ: 'っ', る: 'っ', く: 'い', ぐ: 'い', す: 'し', ぬ: 'ん', ぶ: 'ん', む: 'ん' }
  const A: Record<string, string> = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' }
  if (I[last] && w !== 'する' && w !== 'くる') out.push(body + I[last], w === 'いく' ? 'いっ' : body + TE[last], body + A[last])
  if (last === 'る' && w !== 'する' && w !== 'くる') out.push(body) // ichidan: たべ(ます)
  if (w.endsWith('する')) out.push(w.slice(0, -2) + 'し', w.slice(0, -2) + 'さ', w.slice(0, -2) + 'せ')
  // One-kana stems look like other words, so they need their ending too.
  if (w === 'する') out.push('しま', 'して', 'した', 'しな', 'しよ', 'させ', 'され', 'すれ')
  if (w === 'くる') out.push('きま', 'きて', 'きた', 'こな', 'こよ', 'くれ')
  return out
}

function kanaIndex() {
  if (KANA) return KANA
  KANA = new Map()
  const put = (k: string, v: KanaKey) => {
    if (k.length < 2) return
    const cur = KANA!.get(k)
    if (cur && cur.p >= v.p) return
    KANA!.set(k, v)
    kanaMax = Math.max(kanaMax, k.length)
  }
  for (const w of ALL) if (ALL_KANA.test(w.w)) for (const f of kanaForms(w.w)) put(f, { word: w, p: 2 })
  // Kanji words spelled in kana have to be 3+ kana long, or particles and short endings match by accident.
  // Short ones like あめ and はし match way too much, so for those only the verb stems count (いき・のん).
  for (const w of ALL)
    if (!ALL_KANA.test(w.w) && ALL_KANA.test(w.r))
      for (const f of kanaForms(w.r)) {
        const verb = /^to /.test(w.m)
        // only verbs and い-adjectives get these (よる "night" shouldn't match より)
        if (f === w.r ? w.r.length >= 3 : verb || (w.r.endsWith('い') && w.r.length >= 3)) put(f, { word: w, p: 1 })
      }
  return KANA
}

export interface Hit {
  /** where it is in the text we searched */
  start: number
  end: number
  text: string
  word?: DictWord
  reading?: string
  kanji?: Seg['kanji']
}

const ENDINGS = 'でください でいました でいます でいる でいた ないでください ないで ませんでした ませんか ました ません ましょう ます なかった なくて ない ていました ています ている ていた てください てしまう ちゃう って んで んだ かった くて ければ られる れる させる せる よう て で た だ ば る う く い'.split(' ')
/** The longest ending at the start of s. It can start with up to two kana of the stem (い+ている, り+ます). */
function conjTail(s: string, maxPre = 2): string {
  let best = ''
  for (let p = 0; p <= maxPre; p++) {
    const pre = s.slice(0, p)
    if (!/^[ぁ-ゖ]*$/.test(pre) || /[をはがへともの]/.test(pre) || pre.length < p) break
    for (const e of ENDINGS) if (s.startsWith(pre + e) && p + e.length > best.length) best = pre + e
  }
  return best
}

/** The word at position i. Longest match wins, like Yomitan. */
export function lookupAt(text: string, i: number): Hit | null {
  const c = text[i]
  if (!c) return null
  if (HAS_KANJI.test(c) || /[0-9０-９]/.test(c)) {
    // split the whole run, so words break in the same places as in the reading view
    let pos = 0
    for (const g of tokenize(text)) {
      const end = pos + g.text.length
      if (i >= pos && i < end && (g.word || g.kanji)) {
        // take the ending too, like Yomitan does (開 + いている, 変わ + ります)
        const w = g.word
        const t = w && g.text !== w.w && isKana(w.w.at(-1)!) ? conjTail(text.slice(end)) : ''
        return { start: pos, end: end + t.length, text: g.text + t, word: w, reading: g.reading && g.reading + t, kanji: g.kanji }
      }
      if (i >= pos && i < end) break
      pos = end
    }
    if (!HAS_KANJI.test(c)) return null
    return { start: i, end: i + 1, text: c, kanji: kanjiInfo(c) }
  }
  if (!/[ぁ-ゖァ-ヺー]/.test(c)) return null
  const idx = kanaIndex()
  for (let n = Math.min(kanaMax, text.length - i); n >= 2; n--) {
    const k = idx.get(text.slice(i, i + n))
    if (k) {
      // The match may already hold part of the ending (しま|せんか), so split it again near the end.
      let end = i + n
      if (text.slice(i, i + n) !== (k.p === 2 ? k.word.w : k.word.r))
        for (let j = Math.max(i + 1, i + n - 2); j <= i + n; j++) end = Math.max(end, j + conjTail(text.slice(j), 0).length)
      const t = text.slice(i, end)
      return { start: i, end, text: t, word: k.word, reading: t }
    }
  }
  return null
}
