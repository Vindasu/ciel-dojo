import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { kunText } from '../data/kanji'
import { Rich } from './Rich'
import { Examples, plainText } from './HoverDict'
import { PitchLine } from './Pitch'
import { aboveLevel, examplesFor, HAS_KANJI, kanjiInfo, lookupPhrase, readingOf, rubyParts, studyFloor, tokenize, type Seg } from '../lib/dict'

/** A flat list of clickable units: dictionary words plus single kana / punctuation characters. */
interface Unit extends Seg {
  /** wrapper: underline [[x]] or blank marker ［1］ */
  u?: boolean
  /** highlighted answer {{x}} */
  hl?: boolean
  marker?: boolean
}

function units(text: string): Unit[] {
  const out: Unit[] = []
  for (const part of text.split(/(\[\[.+?\]\]|\{\{.+?\}\}|＿★＿|★|［\d］)/g)) {
    if (!part) continue
    if (part === '＿★＿' || part === '★' || /^［\d］$/.test(part)) {
      out.push({ text: part, marker: true })
      continue
    }
    const u = part.startsWith('[[') && part.endsWith(']]')
    const hl = part.startsWith('{{') && part.endsWith('}}')
    for (const s of tokenize(u || hl ? part.slice(2, -2) : part)) {
      if (s.word || s.kanji) out.push({ ...s, u, hl })
      else for (const ch of s.text) out.push({ text: ch, u, hl })
    }
  }
  return out
}

/** Above-N4 words get furigana automatically, as on the real test (but never the underlined target word). */
/** written in kana on the test when its kanji are above the level being studied */
const autoRuby = (x: Unit) => !x.u && !!x.reading && (aboveLevel(x.word ? (x.word.k ?? x.word.l) : undefined) || aboveLevel(x.kanji?.l))

const PUNCT = /^[\s　、。，．,.「」『』（）()【】！？!?・：:…〜~＋+＝=/※★→]+$/
const lookable = (x: Unit) => !x.marker && !PUNCT.test(x.text)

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

/** Remembered "show furigana on everything" switch. */
export function useFurigana(): [boolean, () => void] {
  const [on, setOn] = useState(() => localStorage.getItem('ciel.furigana') === '1')
  const toggle = () =>
    setOn((v) => {
      localStorage.setItem('ciel.furigana', v ? '0' : '1')
      return !v
    })
  return [on, toggle]
}

const LEVEL: Record<number, string> = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'above N3' }

/**
 * Passage text where every kanji word can be looked up:
 * hover → furigana, click/tap → definition card, with ◀ ▶ to extend the selection into a phrase.
 */
export function LookupText({
  text,
  className,
  furigana = false,
  off = false,
}: {
  text: string
  className?: string
  furigana?: boolean
  /** render plain (no lookups), e.g. before answering a kanji/vocab question */
  off?: boolean
}) {
  const us = useMemo(() => units(text), [text])
  const [sel, setSel] = useState<{ a: number; b: number } | null>(null)
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const rootRef = useRef<HTMLSpanElement>(null)

  const open = (i: number, el: HTMLElement) => {
    setSel({ a: i, b: i })
    setAnchor(el.getBoundingClientRect())
  }
  // re-anchor to the current selection's first unit when it changes
  useLayoutEffect(() => {
    if (!sel) return
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-i="${sel.a}"]`)
    if (el) setAnchor(el.getBoundingClientRect())
  }, [sel])

  // data-nolookup: the hover dictionary skips this too (e.g. the kanji being tested)
  if (off)
    return us.some(autoRuby) ? (
      <span className={className} data-nolookup>
        {us.map((x, i) => {
          const el = x.marker ? (
            <span key={i} className={x.text === '＿★＿' ? 'star-blank' : x.text === '★' ? 'star' : 'blank-no'}>{x.text}</span>
          ) : autoRuby(x) ? (
            <Ruby key={i} text={x.text} reading={x.reading} />
          ) : (
            <Fragment key={i}>{x.text}</Fragment>
          )
          return x.u ? <u key={i}>{el}</u> : el
        })}
      </span>
    ) : (
      <span data-nolookup>
        <Rich text={text.replace(/\{\{(.+?)\}\}/g, '$1')} className={className} />
      </span>
    )
  return (
    <span className={`${className ?? ''} lookup ${furigana ? 'furi-on' : ''}`} ref={rootRef}>
      {us.map((x, i) => {
        if (x.marker) return <span key={i} className={x.text === '＿★＿' ? 'star-blank' : x.text === '★' ? 'star' : 'blank-no'}>{x.text}</span>
        if (x.text === '\n') return <Fragment key={i}>{'\n'}</Fragment>
        const inSel = sel && i >= sel.a && i <= sel.b
        const isWord = !!(x.word || x.kanji)
        const ruby = isWord && (furigana || autoRuby(x))
        const node = ruby ? <Ruby text={x.text} reading={x.reading} /> : x.text
        const cls = `${isWord ? 'lw' : 'lc'} ${inSel ? 'sel' : ''}`
        const el = (
          <span
            key={i}
            data-i={i}
            data-r={isWord && !ruby ? x.reading : undefined}
            className={cls}
            onClick={isWord ? (e) => open(i, e.currentTarget) : undefined}
            role={isWord ? 'button' : undefined}
            tabIndex={isWord ? 0 : undefined}
            onKeyDown={
              isWord
                ? (e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    e.stopPropagation()
                    open(i, e.currentTarget)
                  }
                : undefined
            }
          >
            {node}
          </span>
        )
        return x.u ? <u key={i}>{el}</u> : x.hl ? <mark key={i}>{el}</mark> : el
      })}
      {sel && anchor && (
        <LookupCard
          us={us}
          sel={sel}
          anchor={anchor}
          setSel={setSel}
          close={() => setSel(null)}
          root={rootRef.current}
        />
      )}
    </span>
  )
}

function LookupCard({
  us,
  sel,
  anchor,
  setSel,
  close,
  root,
}: {
  us: Unit[]
  sel: { a: number; b: number }
  anchor: DOMRect
  setSel: (s: { a: number; b: number }) => void
  close: () => void
  root: HTMLElement | null
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const span = us.slice(sel.a, sel.b + 1)
  const text = span.map((x) => x.text).join('')
  const words = span.filter((x) => x.word || x.kanji)
  const single = span.length === 1 && words.length === 1 ? words[0] : null
  const phrase = !single ? lookupPhrase(text) : undefined
  const reading = readingOf(span)
  const kanji = [...new Set([...text].filter((c) => HAS_KANJI.test(c)))]
    .map((c) => kanjiInfo(c) ?? { k: c, on: '', kun: '', m: '', l: 2 as const })
    .slice(0, 6)

  const canLeft = sel.a > 0 && lookable(us[sel.a - 1])
  const canRight = sel.b < us.length - 1 && lookable(us[sel.b + 1])
  // grow by one phrase chunk: a word plus the kana that follow it (図書館が → 開いている → 時間が)
  const kana = (x?: Unit) => !!x && lookable(x) && !x.word && !x.kanji && /^[ぁ-ゖー]$/.test(x.text)
  const grow = (dir: -1 | 1) => {
    if (dir > 0) {
      let b = sel.b + 1
      if (us[b]?.word || us[b]?.kanji) while (kana(us[b + 1])) b++
      else while (kana(us[b + 1])) b++
      setSel({ a: sel.a, b })
    } else {
      let a = sel.a - 1
      while (kana(us[a]) && a > 0 && lookable(us[a - 1])) a--
      setSel({ a, b: sel.b })
    }
  }
  const shrink = () => {
    const first = us.findIndex((x, i) => i >= sel.a && i <= sel.b && (x.word || x.kanji))
    setSel({ a: first >= 0 ? first : sel.a, b: first >= 0 ? first : sel.a })
  }

  // close on outside click / Escape; arrow keys extend
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      // clicks on the card, or on another word (which re-opens the card there), keep it open
      if (ref.current?.contains(t) || (root?.contains(t) && (t as Element).closest?.('.lw'))) return
      close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight' && canRight) grow(1)
      else if (e.key === 'ArrowLeft' && canLeft) grow(-1)
      else return
      e.stopPropagation()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey, true)
    }
  })

  // place below the word (or above if no room), clamped to the viewport
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.innerWidth < 600) {
      setPos(null) // bottom sheet via CSS
      return
    }
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, anchor.left + anchor.width / 2 - w / 2))
    const below = anchor.bottom + 10
    const top = below + h > window.innerHeight - 8 ? Math.max(8, anchor.top - h - 10) : below
    setPos({ left, top })
  }, [anchor, sel])

  const meaning = single?.word?.m ?? phrase?.m
  const dict = single?.word ?? phrase
  const level = dict?.l ?? (single?.kanji ? single.kanji.l : undefined)

  return createPortal(
    <div
      className="lookup-card"
      ref={ref}
      role="dialog"
      aria-label={`Dictionary: ${text}`}
      style={pos ? { left: pos.left, top: pos.top } : undefined}
    >
      <div className="lk-head">
        <div className="lk-word">
          {span.map((x, i) => (x.word || x.kanji ? <Ruby key={i} text={x.text} reading={x.reading} /> : <Fragment key={i}>{x.text}</Fragment>))}
        </div>
        <button className="lk-x" onClick={close} aria-label="Close">✕</button>
      </div>
      <div className="lk-ext">
        <button className="btn small" onClick={() => grow(-1)} disabled={!canLeft} aria-label="Extend left">◀＋</button>
        <span className="fine">{span.length > 1 ? 'phrase' : 'extend to a phrase'}</span>
        <button className="btn small" onClick={() => grow(1)} disabled={!canRight} aria-label="Extend right">＋▶</button>
        {span.length > 1 && <button className="btn small" onClick={shrink}>reset</button>}
      </div>
      {reading && <p className="lk-read">{reading}</p>}

      {meaning && <p className="lk-mean">{meaning}</p>}
      {dict && dict.w !== text && (
        <p className="lk-dict">
          dictionary form: <b>{dict.w}</b>（{dict.r}）
        </p>
      )}
      {level && <span className={`lk-lv lv${level}`}>{LEVEL[level]}{aboveLevel(level) ? ` — usually written in kana on the N${studyFloor()} test` : ''}</span>}
      {dict && <PitchLine w={dict} />}
      {dict && <Examples w={dict} avoid={plainText(root?.closest('.quiz-body') ?? root?.closest('.card, main'))} />}

      {!single && !phrase && words.length > 0 && (
        <ul className="lk-parts">
          {words.map((x, i) => (
            <li key={i}>
              <b>{x.text}</b>
              {x.reading && <span className="lk-pr">{x.reading}</span>}
              <span>{x.word?.m ?? x.kanji?.m ?? ''}</span>
            </li>
          ))}
        </ul>
      )}

      {kanji.length > 0 && (
        <div className="lk-kanji">
          {kanji.map((k) => (
            <div key={k.k} className="lk-k">
              <span className="lk-kc">{k.k}</span>
              <span className="lk-km">
                {k.m || 'not on the N5–N3 lists'}
                {k.on && (
                  <small>
                    音 {k.on}　訓 {k.kun && k.kun !== '—' ? kunText(k.kun) : '—'}
                  </small>
                )}
                {examplesFor(k.k, 3, dict?.w ?? text).map((e) => (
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

    </div>,
    document.body,
  )
}
