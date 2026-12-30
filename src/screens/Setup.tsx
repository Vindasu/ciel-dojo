import { useState } from 'react'
import { KIND_INFO, SECTION_INFO } from '../data/format'
import type { Kind, Section } from '../data/types'
import { questionsFor } from '../lib/questions/bank'
import { accuracy, dueCount, pickSession, type UserData } from '../lib/progress'
import { japaneseVoiceCount, speechAvailable } from '../lib/speech'
import type { QuizCfg, View } from '../types'

const TIMERS: { label: string; v: number | null }[] = [
  { label: 'Rapid · 12s', v: 12 },
  { label: 'Steady · 25s', v: 25 },
  { label: 'Exam pace', v: -1 },
  { label: 'Untimed', v: null },
]

// About what the real test gives you (vocab 28 in 25 min, grammar ~50s each, reading ~3-4 min a passage)
const examPace: Record<Section, number | null> = { kanji: 15, vocab: 50, grammar: 60, reading: 180, listening: null }

export function Setup({
  section,
  data,
  go,
  start,
}: {
  section: Section
  data: UserData
  go: (v: View) => void
  start: (cfg: QuizCfg) => void
}) {
  const kinds = (Object.keys(KIND_INFO) as Kind[]).filter((k) => KIND_INFO[k].section === section)
  const [picked, setPicked] = useState<Kind[]>(kinds)
  const [len, setLen] = useState(section === 'reading' || section === 'listening' ? 10 : 20)
  const [timer, setTimer] = useState<number | null>(section === 'reading' || section === 'listening' ? null : section === 'kanji' ? 12 : 25)
  const info = SECTION_INFO[section]
  const pool = questionsFor(data.level, section, picked)

  const toggle = (k: Kind) => setPicked((p) => (p.includes(k) ? (p.length > 1 ? p.filter((x) => x !== k) : p) : [...p, k]))

  const go1 = (mistakesOnly = false) => {
    const qs = pickSession(pool, data, len, mistakesOnly)
    if (!qs.length) return
    start({
      mode: mistakesOnly ? 'review' : 'drill',
      title: `${info.jp} · ${info.en}`,
      questions: qs,
      section,
      perQ: timer === -1 ? examPace[section] : timer,
    })
  }

  return (
    <main className="setup">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <header className={`card setup-head sec-${section}`}>
        <span className="sec-icon big" aria-hidden>{info.icon}</span>
        <div>
          <h1>
            {info.jp} <small>{info.en}</small>
          </h1>
          <p>{info.blurb}</p>
        </div>
      </header>

      {section === 'listening' && speechAvailable() && japaneseVoiceCount() === 0 && (
        <p className="warn card">
          No Japanese voice was found on this device yet. Audio may sound wrong. On Windows add Japanese in Settings → Time &amp; language → Speech; on iPhone/Mac it’s built in. You can always tap “show script”.
        </p>
      )}

      <section className="card">
        <h2 className="h-mini">Question types · 問題</h2>
        <div className="chips">
          {kinds.map((k) => {
            const p = questionsFor(data.level, section, [k])
            const a = accuracy(p, data)
            return (
              <button key={k} className={`chip ${picked.includes(k) ? 'on' : ''}`} onClick={() => toggle(k)} aria-pressed={picked.includes(k)}>
                <b>{KIND_INFO[k].jp}</b>
                <span>{KIND_INFO[k].en}</span>
                <small>
                  {p.length} q · {a.seen ? `${Math.round(a.pct * 100)}%` : 'new'}
                </small>
              </button>
            )
          })}
        </div>
      </section>

      <section className="card row-opts">
        <div>
          <h2 className="h-mini">Length</h2>
          <div className="seg">
            {[10, 20, 40, 999].map((n) => (
              <button key={n} aria-selected={len === n} onClick={() => setLen(n)}>
                {n === 999 ? 'All' : n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="h-mini">Timer</h2>
          <div className="seg">
            {TIMERS.map((t) => (
              <button key={t.label} aria-selected={timer === t.v} onClick={() => setTimer(t.v)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="setup-go">
        <button className="btn primary big" onClick={() => go1(false)} disabled={!pool.length}>
          Start · {Math.min(len, pool.length)} questions
        </button>
        <button className="btn big" onClick={() => go1(true)} disabled={!pickSession(pool, data, 1, true).length}>
          Mistakes only
        </button>
        {section === 'kanji' && (
          <button className="btn big" onClick={() => go({ v: 'flash' })}>
            🃏 Flashcards
          </button>
        )}
        {section === 'kanji' && (
          <button className="btn big" onClick={() => go({ v: 'ktype', key: Date.now() })}>
            ⌨ Type the reading
          </button>
        )}
      </div>
      <p className="fine center">
        {pool.length} questions available at {data.level} · {dueCount(pool, data)} due for review.<span className="kbd-only"> Keys: 1–4 to answer, Enter for next.</span>
      </p>
    </main>
  )
}
