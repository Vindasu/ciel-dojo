import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { VocabEntry } from '../data/types'
import { VOCAB } from '../data/vocab'
import { CAT_NAME, chime, meow, spawnCat, victoryRun } from '../lib/cats'
import { levelMatch, levelNum } from '../lib/gen'
import type { SpeedLog, UserData } from '../lib/progress'
import type { View } from '../types'
import { Cat } from './Cat'
import { LookupText } from './LookupText'

const ROUND = 20
const MIN_MS = 150
const MAX_MS = 2500

function shuffle<T>(a: T[]) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

interface Item {
  v: VocabEntry
  choices: string[]
  answer: number
}

/**
 * Word flash: a word appears for a split second, then is covered; pick its meaning.
 * Exposure shrinks 15% after each correct answer and grows 25% after a miss, so it settles
 * at the speed where she recognizes words instantly — the core skill behind fast reading.
 */
export function WordFlash({
  data,
  go,
  log,
  setFlashMs,
}: {
  data: UserData
  go: (v: View) => void
  log: (l: SpeedLog) => void
  setFlashMs: (ms: number) => void
}) {
  const items = useMemo<Item[]>(() => {
    const pool = VOCAB.filter((v) => levelMatch(v.l, data.level) && /[一-龯]/.test(v.w))
    return shuffle(pool)
      .slice(0, ROUND)
      .map((v) => {
        const others = shuffle(pool.filter((o) => o.m !== v.m)).slice(0, 3).map((o) => o.m)
        const choices = shuffle([v.m, ...others])
        return { v, choices, answer: choices.indexOf(v.m) }
      })
    // one deck per visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const startMs = data.flashMs ?? 900
  const [flashMs, setMs] = useState(startMs)
  const [i, setI] = useState(-1) // -1 = intro
  const [visible, setVisible] = useState(false)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(startMs)
  const timer = useRef(0)

  const item = items[i]
  const done = i >= items.length

  const show = useCallback(
    (idx: number, ms: number) => {
      setI(idx)
      setChosen(null)
      setVisible(false)
      // short pause, then flash
      window.setTimeout(() => {
        setVisible(true)
        timer.current = window.setTimeout(() => setVisible(false), ms)
      }, 450)
    },
    [],
  )
  useEffect(() => () => clearTimeout(timer.current), [])

  const choose = (c: number) => {
    if (chosen !== null || !item) return
    clearTimeout(timer.current)
    setVisible(false)
    setChosen(c)
    const ok = c === item.answer
    chime(data.sound, ok)
    if (ok) setScore((s) => s + 1)
    const next = Math.round(Math.max(MIN_MS, Math.min(MAX_MS, ok ? flashMs * 0.85 : flashMs * 1.25)))
    setMs(next)
    setFlashMs(next) // keep progress even if the round is abandoned
    if (ok) setBest((b) => Math.min(b, flashMs))
    if (ok && (score + 1) % 5 === 0) spawnCat((score + 1) % 10 ? 'beni' : 'shuna', `${flashMs}ms!`, { dur: 2000, hop: true, scale: 5 })
  }

  const next = () => {
    if (i + 1 >= items.length) {
      setI(items.length)
      setFlashMs(flashMs)
      log({ at: Date.now(), mode: 'flash', level: levelNum(data.level), correct: score, total: items.length, flashMs })
      if (score / items.length >= 0.8) {
        meow(data.sound)
        victoryRun(2)
      }
    } else show(i + 1, flashMs)
  }

  // keyboard: 1-4 answer, Enter/space next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (i < 0 || done) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= 4 && chosen === null) choose(n - 1)
      else if ((e.key === 'Enter' || e.key === ' ') && chosen !== null) {
        e.preventDefault()
        next()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return (
    <main className="speed">
      <header className="quiz-top">
        <button className="back" onClick={() => go({ v: 'speed' })}>← back</button>
        <div className="quiz-title">
          <span className="kind-jp">瞬間認識</span>
          <span className="kind-en">Word flash · {flashMs} ms</span>
        </div>
        <div className="quiz-count">{i >= 0 && !done ? `${i + 1}/${items.length}` : ''}</div>
      </header>

      {i < 0 && (
        <section className="card speed-ready">
          <Cat type="beni" scale={5} bubble="じーっ…" />
          <h2>Word flash</h2>
          <p>
            A word appears for just <b>{startMs} ms</b>, then disappears. Pick its meaning. Get it right and the next flash is shorter; miss
            and it slows down. Fast readers recognize words at a glance — this trains exactly that.
          </p>
          <button className="btn primary big" onClick={() => show(0, flashMs)}>Start · {items.length} words</button>
        </section>
      )}

      {item && !done && (
        <section className="card flash-card" data-nolookup={chosen === null || undefined}>
          <div className={`flash-word ${visible ? 'on' : ''}`} aria-live="off">
            {visible || chosen !== null ? item.v.w : '＿＿'}
          </div>
          {chosen !== null && <div className="flash-reading">{item.v.r}</div>}
          <div className="choices">
            {item.choices.map((c, ci) => {
              const state = chosen === null ? '' : ci === item.answer ? 'right' : ci === chosen ? 'wrong' : 'dim'
              return (
                <button key={ci} className={`choice ${state}`} onClick={() => choose(ci)} disabled={chosen !== null}>
                  <span className="num">{ci + 1}</span>
                  <span className="txt">{c}</span>
                </button>
              )
            })}
          </div>
          {chosen !== null && (
            <div className={`feedback ${chosen === item.answer ? 'ok' : 'ng'}`}>
              <p className="verdict">{chosen === item.answer ? 'せいかい！' : 'ざんねん'}</p>
              <p className="explain">
                <LookupText text={item.v.w} />（{item.v.r}）— {item.v.m} · next flash: {flashMs} ms
              </p>
              <button className="btn primary" onClick={next} autoFocus>
                Next ↵
              </button>
            </div>
          )}
        </section>
      )}

      {done && (
        <section className="card speed-result">
          <Cat type={score >= 16 ? 'shuna' : 'beni'} scale={6} mood={score >= 16 ? 'happy' : 'idle'} bubble={score >= 16 ? 'はやい！' : 'にゃ'} />
          <p className="big-score">
            {score}
            <span>/{items.length}</span>
          </p>
          <div className="res-stats">
            <span>
              flash now <b>{flashMs} ms</b>
            </span>
            <span>
              fastest correct <b>{best} ms</b>
            </span>
            <span>
              started at <b>{startMs} ms</b>
            </span>
          </div>
          <p className={`cat-says cs-${score >= 16 ? 'shuna' : 'beni'}`}>
            <b>{CAT_NAME[score >= 16 ? 'shuna' : 'beni']}</b>{' '}
            {flashMs < startMs
              ? `Faster! Your flash went from ${startMs} to ${flashMs} ms. Words are becoming instant.`
              : 'Same speed as before — the misses will come back around. Keep flashing!'}
          </p>
          <div className="res-actions">
            <button className="btn primary big" onClick={() => go({ v: 'flashwords', key: Date.now() })}>Again</button>
            <button className="btn big" onClick={() => go({ v: 'speed' })}>Done</button>
          </div>
        </section>
      )}
    </main>
  )
}
