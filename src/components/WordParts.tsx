import { Fragment } from 'react'
import { HAS_KANJI, kanjiInfo, rubyParts, tokenize, type DictWord, type Seg } from '../lib/japanese/dict'
import { aboveLevel } from '../lib/level'
import { exampleSentences } from '../lib/questions/sentences'

// What the hover card and the tap card share.

export const LEVEL: Record<number, string> = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'above N3' }

/** The kanji in a word, each once. Ones that aren't on any list still get an (empty) entry. */
export const kanjiIn = (text: string) =>
  [...new Set([...text].filter((c) => HAS_KANJI.test(c)))].map((c) => kanjiInfo(c) ?? { k: c, on: '', kun: '', m: '', l: 2 as const })

/** Its kanji are above the level being studied, so the test would print it with furigana. */
export const needsRuby = (g: Seg) => !!g.reading && (aboveLevel(g.word ? (g.word.k ?? g.word.l) : undefined) || aboveLevel(g.kanji?.l))

export function Ruby({ text, reading }: { text: string; reading?: string }) {
  return (
    <>
      {rubyParts(text, reading).map(([t, r], i) =>
        r ? (
          <ruby key={i}>
            {t}
            <rt>{r}</rt>
          </ruby>
        ) : (
          <Fragment key={i}>{t}</Fragment>
        ),
      )}
    </>
  )
}

/** Visible text of an element without furigana (rt), for overlap checks. */
export function plainText(el: Element | null | undefined): string {
  if (!el) return ''
  let s = ''
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (t.parentElement?.closest('rt') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let t = walk.nextNode(); t; t = walk.nextNode()) s += (t as Text).data
  return s
}

/** Two short sentences from the question bank that use the word. */
export function Examples({ w, avoid = '' }: { w: DictWord; avoid?: string }) {
  const ex = exampleSentences(w, 2, avoid)
  if (!ex.length) return null
  return (
    <ul className="hd-ex">
      {ex.map((e, i) => (
        <li key={i}>
          <Sentence text={e.before} />
          <b>
            <Sentence text={e.word} />
          </b>
          <Sentence text={e.after} />
        </li>
      ))}
    </ul>
  )
}

/** A sentence with the word in bold; words above N4 get furigana, as on the test. */
function Sentence({ text }: { text: string }) {
  return (
    <>
      {tokenize(text).map((g, i) =>
        needsRuby(g) ? <Ruby key={i} text={g.text} reading={g.reading} /> : <span key={i}>{g.text}</span>,
      )}
    </>
  )
}
