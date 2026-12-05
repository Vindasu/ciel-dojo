import { useMemo, useState } from 'react'
import { SNOW, SNOW_PHRASES, type SnowItem } from '../data/snow'
import { speakLines } from '../lib/speech'
import type { View } from '../types'
import { Ruby } from './LookupText'

// ゲレンデ日本語 — skiing & snowboarding Japanese, on a snowy page.

const say = (t: string) => void speakLines([{ s: 'N', t }], 0.85)
const HAS_KANJI = /[一-龯々]/

function shuffle<T>(a: T[]): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Falling snow: a fixed set of flakes with varied size, drift and speed (CSS only). */
function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: (i * 37) % 100,
        size: 2 + ((i * 7) % 5),
        dur: 7 + ((i * 13) % 9),
        delay: -((i * 17) % 15),
        drift: ((i % 5) - 2) * 14,
      })),
    [],
  )
  return (
    <div className="snowfall" aria-hidden>
      {flakes.map((f, i) => (
        <i
          key={i}
          style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px` }}
        />
      ))}
    </div>
  )
}

function Word({ it }: { it: SnowItem }) {
  const [w, r, ro, en, note] = it
  return (
    <li className="sn-word">
      <button className="sn-say" onClick={() => say(w)} aria-label={`Say ${w}`}>🔊</button>
      <span className="sn-jp">{HAS_KANJI.test(w) ? <Ruby text={w} reading={r} /> : w}</span>
      <span className="sn-ro">{ro}</span>
      <span className="sn-en">{en}</span>
      {note && <span className="sn-note">{note}</span>}
    </li>
  )
}

function SnowQuiz() {
  const all = useMemo(() => SNOW.flatMap((g) => g.items), [])
  const [round, setRound] = useState(0)
  const qs = useMemo(() => shuffle(all).slice(0, 10), [all, round])
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = qs[i]
  const choices = useMemo(() => (q ? shuffle([q, ...shuffle(all.filter((x) => x !== q)).slice(0, 3)]) : []), [q, all])
  if (!q)
    return (
      <div className="sn-quiz-done">
        <p className="big-score">
          {score}
          <span>/{qs.length}</span>
        </p>
        <p>{score >= 9 ? 'ゲレンデの王様！ Lord of the slopes.' : score >= 6 ? 'いい感じ！ Nice.' : 'もう一本！ One more run.'}</p>
        <button
          className="btn primary"
          onClick={() => {
            setRound((r) => r + 1)
            setI(0)
            setScore(0)
          }}
        >
          Again ↻
        </button>
      </div>
    )
  return (
    <div className="sn-quiz">
      <div className="kq-top">
        <span>
          {i + 1}/{qs.length}
        </span>
        <span>✓ {score}</span>
      </div>
      <button className="sn-q" onClick={() => say(q[0])} data-nolookup={chosen === null || undefined}>
        {q[0]}
      </button>
      <div className="choices long" data-nolookup>
        {choices.map((c, k) => {
          const state = chosen === null ? '' : c === q ? 'right' : k === chosen ? 'wrong' : 'dim'
          return (
            <button
              key={k}
              className={`choice ${state}`}
              disabled={chosen !== null}
              onClick={() => {
                setChosen(k)
                if (c === q) setScore((s) => s + 1)
                say(q[0])
              }}
            >
              <span className="num">{k + 1}</span>
              <span className="txt">{c[3]}</span>
            </button>
          )
        })}
      </div>
      {chosen !== null && (
        <p className="sn-ans">
          {q[0]}（{q[1]}・{q[2]}）
          <button
            className="btn primary small"
            onClick={() => {
              setChosen(null)
              setI((n) => n + 1)
            }}
            autoFocus
          >
            Next ↵
          </button>
        </p>
      )}
    </div>
  )
}

export function SnowPage({ go }: { go: (v: View) => void }) {
  const [tab, setTab] = useState<string>('phrases')
  const group = SNOW.find((g) => g.id === tab)
  return (
    <main className="snow-page">
      <Snowfall />
      <div className="snow-inner">
        <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
        <header className="snow-head">
          <svg className="snow-peaks" viewBox="0 0 400 90" aria-hidden preserveAspectRatio="none">
            <path d="M0 90 L70 30 L110 55 L170 8 L230 60 L280 28 L340 66 L400 40 L400 90 Z" className="pk-back" />
            <path d="M150 26 L170 8 L190 26 L180 22 L170 30 L160 22 Z M268 38 L280 28 L292 38 L285 35 L280 40 L274 35 Z" className="pk-cap" />
            <path d="M0 90 L60 58 L120 76 L200 44 L260 80 L330 56 L400 74 L400 90 Z" className="pk-front" />
          </svg>
          <h1>
            ゲレンデ日本語 <small>Ski &amp; snowboard Japanese</small>
          </h1>
          <p>Words, signs and phrases for a day on a Japanese mountain. Tap 🔊 to hear any of them; hover or tap words for the dictionary.</p>
        </header>

        <nav className="snow-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'phrases'} onClick={() => setTab('phrases')}>💬 Phrases</button>
          {SNOW.map((g) => (
            <button key={g.id} role="tab" aria-selected={tab === g.id} onClick={() => setTab(g.id)}>
              {g.icon} {g.en}
            </button>
          ))}
          <button role="tab" aria-selected={tab === 'quiz'} onClick={() => setTab('quiz')}>⛷ Quiz</button>
        </nav>

        <section className="snow-card">
          {tab === 'phrases' && (
            <ul className="sn-phrases">
              {SNOW_PHRASES.map(([jp, kana, ro, en, sit]) => (
                <li key={jp}>
                  <span className="sn-sit">{sit}</span>
                  <span className="sn-pjp">
                    <button className="sn-say" onClick={() => say(jp)} aria-label="Say it">🔊</button>
                    {jp}
                  </span>
                  <span className="sn-pkana">{kana}</span>
                  <span className="sn-ro">{ro}</span>
                  <span className="sn-en">{en}</span>
                </li>
              ))}
            </ul>
          )}
          {group && (
            <>
              <h2>
                {group.jp} <small>{group.en}</small>
              </h2>
              <ul className="sn-words">
                {group.items.map((it) => (
                  <Word key={it[0]} it={it} />
                ))}
              </ul>
            </>
          )}
          {tab === 'quiz' && <SnowQuiz />}
        </section>
      </div>
    </main>
  )
}
