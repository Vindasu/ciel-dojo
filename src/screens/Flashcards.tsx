import { useEffect, useMemo, useState } from 'react'
import { KANJI, kunParts } from '../data/words/kanji'
import { chime, spawnCat } from '../lib/cats'
import { examplesFor } from '../lib/japanese/dict'
import { levelMatch } from '../lib/level'
import type { UserData } from '../lib/progress'
import type { View } from '../types'
import { Cat } from '../components/Cat'
import { LookupText } from '../components/LookupText'
import { StrokeOrder } from '../components/StrokeOrder'

type Grade = 0 | 1 | 2 | 3 // again / hard / good / easy

export function Flashcards({
  data,
  go,
  onGrade,
  onDone,
}: {
  data: UserData
  go: (v: View) => void
  onGrade: (id: string, correct: boolean, ms: number, hard: boolean) => void
  onDone: (n: number, correct: number) => void
}) {
  const deck = useMemo(() => {
    const now = Date.now()
    const cards = KANJI.filter((k) => levelMatch(k.l, data.level))
    const w = (k: (typeof cards)[number]) => {
      const st = data.items[`fc-${k.k}`]
      if (!st) return 3 + Math.random()
      if (st.d <= now) return 5 + (6 - st.b) + Math.random()
      return Math.random() * 0.5
    }
    return cards
      .map((k) => ({ k, w: w(k) }))
      .sort((a, b) => b.w - a.w)
      .slice(0, 20)
      .map((x) => x.k)
    // pick the cards once, or they'd change under you after every answer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [queue, setQueue] = useState(deck)
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [t0, setT0] = useState(Date.now())
  const [tally, setTally] = useState({ n: 0, c: 0 })
  const card = queue[i]

  const examples = useMemo(() => (card ? examplesFor(card.k, 4) : []), [card])

  const grade = (g: Grade) => {
    if (!card || !flipped) return
    const correct = g >= 1
    onGrade(`fc-${card.k}`, correct, Date.now() - t0, g === 1)
    chime(data.sound, correct)
    const nt = { n: tally.n + 1, c: tally.c + (correct ? 1 : 0) }
    setTally(nt)
    let q = queue
    if (g === 0) q = [...queue.slice(0, i + 4), card, ...queue.slice(i + 4)]
    setQueue(q)
    if (nt.n % 10 === 0) spawnCat(nt.n % 20 ? 'beni' : 'shuna', 'がんばって！')
    if (i + 1 >= q.length) onDone(nt.n, nt.c)
    else {
      setI(i + 1)
      setFlipped(false)
      setT0(Date.now())
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped(true)
      } else if (['1', '2', '3', '4'].includes(e.key)) grade((Number(e.key) - 1) as Grade)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!card) return null
  return (
    <main className="flash">
      <header className="quiz-top">
        <button className="back" onClick={() => (tally.n ? onDone(tally.n, tally.c) : go({ v: 'home' }))}>
          {tally.n ? 'End ✕' : '← back'}
        </button>
        <div className="quiz-title">
          <span className="kind-jp">漢字カード</span>
          <span className="kind-en">Anki-style flashcards</span>
        </div>
        <div className="quiz-count">{i + 1}/{queue.length}</div>
      </header>
      <div className="progress"><i style={{ width: `${(100 * i) / queue.length}%` }} /></div>

      <div
        className={`card flashcard ${flipped ? 'flipped' : ''}`}
        data-nolookup={!flipped || undefined}
        onClick={() => setFlipped(true)}
        role={flipped ? undefined : 'button'}
        tabIndex={flipped ? undefined : 0}
        aria-label={flipped ? undefined : 'flip card'}
      >
        <span className="fc-level">N{card.l}</span>
        <span className="fc-kanji">{card.k}</span>
        {flipped ? (
          <span className="fc-back">
            <span className="fc-mean">{card.m}</span>
            <span className="fc-read"><b>音</b> {card.on}</span>
            <span className="fc-read">
              <b>訓</b>{' '}
              {kunParts(card.kun).length === 0
                ? '—'
                : kunParts(card.kun).map(({ stem, oku }, i) => (
                    <span key={i} className="kun">
                      {i > 0 && '、'}
                      {stem}
                      {oku && <span className="oku">{oku}</span>}
                      {oku && <small className="kun-w">（{card.k}{oku}）</small>}
                    </span>
                  ))}
            </span>
            {kunParts(card.kun).some((p) => p.oku) && (
              <span className="fc-note">dimmed = okurigana, the hiragana written after the kanji</span>
            )}
            {examples.length > 0 && (
              <span className="fc-ex">
                <span className="fc-ex-h">Words with {card.k}</span>
                {examples.map((v) => (
                  <span key={v.w}>
                    <LookupText text={v.w} />
                    <small>（{v.r}）{v.m}</small>
                  </span>
                ))}
              </span>
            )}
            <StrokeOrder kanji={card.k} />
          </span>
        ) : (
          <span className="fc-hint">tap / space to flip — say the meaning &amp; readings first</span>
        )}
        <span className="fc-cat"><Cat type={i % 2 ? 'beni' : 'shuna'} scale={4} mood={flipped ? 'happy' : 'idle'} /></span>
      </div>

      <div className={`grades ${flipped ? '' : 'hidden'}`}>
        <button className="btn g0" onClick={() => grade(0)}><b>1</b> Again</button>
        <button className="btn g1" onClick={() => grade(1)}><b>2</b> Hard</button>
        <button className="btn g2" onClick={() => grade(2)}><b>3</b> Good</button>
        <button className="btn g3" onClick={() => grade(3)}><b>4</b> Easy</button>
      </div>
    </main>
  )
}
