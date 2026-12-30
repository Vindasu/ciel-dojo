import { Fragment, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { kunText } from '../data/words/kanji'
import { examplesFor, lookupPhrase, readingOf, tokenize, type Seg } from '../lib/japanese/dict'
import { aboveLevel, studyFloor } from '../lib/level'
import { PitchLine } from './Pitch'
import { isMarker, Marker, Rich } from './Rich'
import { Examples, kanjiIn, LEVEL, needsRuby, plainText, Ruby } from './WordParts'

/** One thing you can tap: a word, or a single kana or punctuation mark. */
interface Unit extends Seg {
  /** [[x]] gets an underline, ［1］ is a blank's number */
  u?: boolean
  /** {{x}} is the highlighted answer */
  hl?: boolean
  marker?: boolean
}

function units(text: string): Unit[] {
  const out: Unit[] = []
  for (const part of text.split(/(\[\[.+?\]\]|\{\{.+?\}\}|＿★＿|★|［\d］)/g)) {
    if (!part) continue
    if (isMarker(part)) {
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

/** The test would write it in kana at this level, so show furigana. Never on the underlined word, since that's the question. */
const autoRuby = (x: Unit) => !x.u && needsRuby(x)

const PUNCT = /^[\s　、。，．,.「」『』（）()【】！？!?・：:…〜~＋+＝=/※★→]+$/
const lookable = (x: Unit) => !x.marker && !PUNCT.test(x.text)

/**
 * Text where you can look up every word. Hover for furigana, tap for a card,
 * and use ◀ ▶ to stretch the selection into a phrase.
 */
export const LookupText = memo(function LookupText({
  text,
  className,
  furigana = false,
  off = false,
}: {
  text: string
  className?: string
  furigana?: boolean
  /** no lookups, like before a vocab question is answered */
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
  // the selection moved, so move the card with it
  useLayoutEffect(() => {
    if (!sel) return
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-i="${sel.a}"]`)
    if (el) setAnchor(el.getBoundingClientRect())
  }, [sel])

  // the hover dictionary skips this too, like when the kanji is the question
  if (off)
    return us.some(autoRuby) ? (
      <span className={className} data-nolookup>
        {us.map((x, i) => {
          const el = x.marker ? (
            <Marker key={i} t={x.text} />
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
        if (x.marker) return <Marker key={i} t={x.text} />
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
})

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
  const kanji = kanjiIn(text).slice(0, 6)

  const canLeft = sel.a > 0 && lookable(us[sel.a - 1])
  const canRight = sel.b < us.length - 1 && lookable(us[sel.b + 1])
  // Grow by a whole chunk, the word plus the kana after it (図書館が → 開いている → 時間が).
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

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      // A tap on the card, or on another word (which moves the card there), shouldn't close it.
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

  // under the word, or above it if there's no room
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.innerWidth < 600) {
      setPos(null) // phones get a sheet at the bottom, done in CSS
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
