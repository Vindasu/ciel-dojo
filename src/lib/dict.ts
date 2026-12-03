import { GLOSSARY } from '../data/glossary'
import { EXTRA_KANJI, KANJI } from '../data/kanji'
import type { KanjiEntry } from '../data/types'
import { VOCAB } from '../data/vocab'
import { matchCounter } from './counters'

// ---------------------------------------------------------------------------
// Tiny dictionary + longest-match tokenizer for reading passages.
// Words come from the vocab list plus a passage glossary; anything left over
// falls back to single-kanji entries so every kanji can be looked up.
// ---------------------------------------------------------------------------

export interface DictWord {
  /** dictionary form as written */
  w: string
  /** reading of the dictionary form */
  r: string
  m: string
  /** 5 / 4 = on the N5/N4 list; 3 = above level (written in kana on the real test) */
  l: 3 | 4 | 5
}

export interface Seg {
  text: string
  /** matched word (absent for plain kana / punctuation) */
  word?: DictWord
  /** reading of exactly `text` (for furigana), when known */
  reading?: string
  /** single-kanji fallback */
  kanji?: Omit<KanjiEntry, 'l'> & { l: 3 | 4 | 5 }
}

const HAS_KANJI = /[一-龯々〆ヵヶ]/
const isKana = (c: string) => /[ぁ-ゖー]/.test(c)

interface Key {
  word: DictWord
  /** reading of the key text */
  reading: string
}

const KANJI_BY = new Map(KANJI.map((k) => [k.k, k]))
/** off-list kanji (level 3 = above N4) so the lookup card can still explain them */
const EXTRA_BY = new Map(EXTRA_KANJI.map((k) => [k.k, { ...k, l: 3 as const }]))
export const kanjiInfo = (k: string) => KANJI_BY.get(k) ?? EXTRA_BY.get(k)

const KEYS = new Map<string, Key>()
let maxLen = 1

function add(key: string, k: Key) {
  if (!HAS_KANJI.test(key) || KEYS.has(key)) return
  KEYS.set(key, k)
  maxLen = Math.max(maxLen, key.length)
}

/** 5 / 4 = every kanji is on that list; 3 = has a kanji above N4 (kana on the real test). */
function levelOf(w: string): 3 | 4 | 5 {
  let l: 3 | 4 | 5 = 5
  for (const ch of w) {
    if (!/[一-龯]/.test(ch)) continue
    const k = KANJI_BY.get(ch)
    if (!k) return 3
    if (k.l === 4) l = 4
  }
  return l
}

let ALL: DictWord[] = []

function build() {
  const words: DictWord[] = (ALL = [...GLOSSARY.map((g) => ({ ...g, l: levelOf(g.w) })), ...VOCAB.map((v) => ({ ...v, l: v.l as 4 | 5 }))])
  // full forms first so they win over stems
  for (const w of words) add(w.w, { word: w, reading: w.r })
  for (const w of words) {
    // conjugating words (食べる, 書く, 高い, 静かな…): also match the stem without the final kana,
    // so 食べました / 書いて / 高くて still find their entry.
    const last = w.w.at(-1)!
    if (w.w.length > 1 && isKana(last) && w.r.endsWith(last)) add(w.w.slice(0, -1), { word: w, reading: w.r.slice(0, -1) })
  }
}
build()


/** Irregular 来る: 来ます/来て/来た → き, 来ない → こ, 来る → く. */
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

/** Split text into dictionary words and plain runs (longest match wins). */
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
    // weekday abbreviations in schedules: （月）, 月・水, 土・日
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
      // no word: one kanji at a time (keep 々 with its kanji)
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
 * Line up a reading with written text so furigana sits only over the kanji:
 * ("食べ", "たべ") → [["食","た"],["べ",""]].
 */
export function rubyParts(text: string, reading?: string): [string, string][] {
  if (!reading) return [[text, '']]
  const runs = text.match(/[ぁ-ゖー]+|[^ぁ-ゖー]+/g) ?? [text]
  const re = new RegExp('^' + runs.map((r) => (isKana(r[0]) ? `(${r})` : '(.+?)')).join('') + '$')
  const m = reading.match(re)
  if (!m) return [[text, reading]]
  return runs.map((r, i) => [r, isKana(r[0]) ? '' : m[i + 1]])
}

/** Kana reading of a run of segments (plain kana kept as-is). Unknown kanji → undefined. */
export function readingOf(segs: Seg[]): string | undefined {
  let s = ''
  for (const g of segs) {
    if (g.reading) s += g.reading
    else if (!HAS_KANJI.test(g.text)) s += g.text
    else return undefined
  }
  return s
}

/** Whole-phrase dictionary hit for an extended selection, if any. */
export function lookupPhrase(text: string): DictWord | undefined {
  const k = KEYS.get(text)
  return k && k.word.w === text ? k.word : undefined
}

export { HAS_KANJI }

/** A few common words that use this kanji (N5 first, shorter first), for flashcards and the lookup card. */
export function examplesFor(k: string, n = 3, skip?: string): DictWord[] {
  const seen = new Set<string>()
  return ALL.filter((w) => w.w.includes(k) && w.w !== skip && !(w.w.endsWith('する') && KEYS.has(w.w.slice(0, -2))) && !seen.has(w.w) && seen.add(w.w))
    .sort((a, b) => b.l - a.l || a.w.length - b.w.length)
    .slice(0, n)
}
