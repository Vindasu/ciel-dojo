import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { kunText } from '../data/kanji'
import { aboveLevel, examplesFor, HAS_KANJI, kanjiInfo, lookupAt, tokenize, type DictWord, type Hit } from '../lib/dict'
import { exampleSentences } from '../lib/gen'
import { Ruby } from './LookupText'
import { PitchLine } from './Pitch'

// Yomitan-style hover dictionary: point at any Japanese word anywhere in the app and a
// card shows its reading, meaning and a couple of example sentences.
// Text inside [data-nolookup] (unanswered choices, flashcard fronts, mock exams) is skipped
// so a hover never gives an answer away.

const SKIP = '.hover-dict, .lookup-card, [data-nolookup], input, textarea, rt, script, style'
const BLOCK = 'p, li, h1, h2, h3, h4, button, td, th, label, dd, dt, .lookup, article, section, div'
const LEVEL: Record<number, string> = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'above N3' }

interface Found {
  hit: Hit
  range: Range
  rect: DOMRect
  /** text on screen around the word, so example sentences don't repeat (or answer) it */
  avoid: string
}

function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  const d = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
    caretRangeFromPoint?: (x: number, y: number) => Range | null
  }
  if (d.caretPositionFromPoint) {
    const p = d.caretPositionFromPoint(x, y)
    return p ? { node: p.offsetNode, offset: p.offset } : null
  }
  const r = d.caretRangeFromPoint?.(x, y)
  return r ? { node: r.startContainer, offset: r.startOffset } : null
}

const inside = (r: DOMRect, x: number, y: number) => x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 2 && y <= r.bottom + 2

function charRect(node: Text, i: number) {
  const r = document.createRange()
  r.setStart(node, i)
  r.setEnd(node, i + 1)
  return r.getBoundingClientRect()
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

function find(x: number, y: number): Found | null {
  const el = document.elementFromPoint(x, y)
  if (!el || el.closest(SKIP)) return null
  const c = caretAt(x, y)
  if (!c || c.node.nodeType !== Node.TEXT_NODE) return null
  const node = c.node as Text
  if (node.parentElement?.closest(SKIP)) return null
  // the caret lands between characters: the one actually under the pointer is on either side
  let idx = -1
  for (const i of [c.offset, c.offset - 1])
    if (i >= 0 && i < node.length && inside(charRect(node, i), x, y)) {
      idx = i
      break
    }
  if (idx < 0 || !/[ぁ-ゖァ-ヺー一-龯々0-9０-９]/.test(node.data[idx])) return null

  // the whole line of text the word sits in, across the per-word spans and ruby of the reading view
  const block = node.parentElement?.closest(BLOCK) ?? node.parentElement!
  const parts: { n: Text; at: number }[] = []
  let text = ''
  let base = -1
  const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => ((t.parentElement?.closest('rt, [data-nolookup]') && t !== node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let t = walk.nextNode() as Text | null; t; t = walk.nextNode() as Text | null) {
    if (t === node) base = text.length
    parts.push({ n: t, at: text.length })
    text += t.data
  }
  if (base < 0) return null
  const hit = lookupAt(text, base + idx)
  if (!hit) return null

  const loc = (off: number, end: boolean) => {
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k]
      if (end ? off > p.at : off >= p.at) return { n: p.n, o: Math.min(off - p.at, p.n.length) }
    }
    return { n: parts[0].n, o: 0 }
  }
  const s = loc(hit.start, false)
  const e = loc(hit.end, true)
  const range = document.createRange()
  range.setStart(s.n, s.o)
  range.setEnd(e.n, e.o)
  const host = block.closest('.quiz-body') ?? block.closest('.card, main') ?? block
  return { hit, range, rect: range.getBoundingClientRect(), avoid: plainText(host) }
}

export function HoverDict() {
  const [found, setFound] = useState<Found | null>(null)

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const HL = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight
    const highlights = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights
    let raf = 0
    let px = 0
    let py = 0
    let cur: Found | null = null
    const set = (f: Found | null) => {
      const same = f && cur && f.hit.start === cur.hit.start && f.hit.text === cur.hit.text && f.range.startContainer === cur.range.startContainer
      if (same || (!f && !cur)) return
      cur = f
      setFound(f)
      if (highlights && HL) {
        if (f) highlights.set('hover-word', new HL(f.range))
        else highlights.delete('hover-word')
      }
    }
    const scan = () => {
      raf = 0
      if (document.querySelector('.lookup-card')) return set(null)
      set(find(px, py))
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(scan)
    }
    const hide = () => set(null)
    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerdown', hide)
    document.addEventListener('keydown', hide)
    document.addEventListener('mouseleave', hide)
    window.addEventListener('scroll', hide, true)
    window.addEventListener('blur', hide)
    return () => {
      cancelAnimationFrame(raf)
      highlights?.delete('hover-word')
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerdown', hide)
      document.removeEventListener('keydown', hide)
      document.removeEventListener('mouseleave', hide)
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return found ? <HoverCard f={found} /> : null
}

function HoverCard({ f }: { f: Found }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const { hit, rect } = f

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, rect.left))
    const below = rect.bottom + 8
    const top = below + h > window.innerHeight - 8 ? Math.max(8, rect.top - h - 8) : below
    setPos({ left, top })
  }, [rect, hit])

  return createPortal(
    <div className="hover-dict" ref={ref} role="tooltip" style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}>
      <WordInfo hit={hit} avoid={f.avoid} />
    </div>,
    document.body,
  )
}

/** Reading, meaning, example sentences and the kanji inside — shared by the hover card. */
export function WordInfo({ hit, avoid }: { hit: Hit; avoid: string }) {
  const w = hit.word
  const kanji = [...new Set([...hit.text].filter((c) => HAS_KANJI.test(c)))]
    .map((c) => kanjiInfo(c) ?? { k: c, on: '', kun: '', m: '', l: 2 as const })
    .slice(0, 4)
  const level = w?.l ?? hit.kanji?.l
  const reading = hit.reading ?? (w && w.w === hit.text ? w.r : undefined)
  return (
    <>
      <div className="hd-head">
        <span className="hd-word">{HAS_KANJI.test(hit.text) ? <Ruby text={hit.text} reading={reading} /> : hit.text}</span>
        {reading && reading !== hit.text && <span className="hd-read">{reading}</span>}
        {level && <span className={`lk-lv lv${level}`}>{LEVEL[level]}</span>}
      </div>
      {w ? <p className="hd-mean">{w.m}</p> : hit.kanji?.m ? <p className="hd-mean">{hit.kanji.m}</p> : null}
      {w && w.w !== hit.text && (
        <p className="hd-dict">
          dictionary form <b>{w.w}</b>（{w.r}）
        </p>
      )}
      {w && <PitchLine w={w} />}
      {w && <Examples w={w} avoid={avoid} />}
      {kanji.length > 0 && (
        <div className="hd-kanji">
          {kanji.map((k) => (
            <div key={k.k} className="hd-k">
              <span className="hd-kc">{k.k}</span>
              <span className="hd-km">
                <span>{k.m || 'not on the N5–N3 lists'}</span>
                {k.on && (
                  <small>
                    音 {k.on}　訓 {k.kun && k.kun !== '—' ? kunText(k.kun) : '—'}
                  </small>
                )}
                {!w &&
                  examplesFor(k.k, 3).map((e) => (
                    <span key={e.w} className="lk-ex">
                      <b>{e.w}</b>
                      <i>{e.r}</i> {e.m}
                    </span>
                  ))}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  )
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
        g.reading && (aboveLevel(g.word ? (g.word.k ?? g.word.l) : undefined) || aboveLevel(g.kanji?.l)) ? <Ruby key={i} text={g.text} reading={g.reading} /> : <span key={i}>{g.text}</span>,
      )}
    </>
  )
}
