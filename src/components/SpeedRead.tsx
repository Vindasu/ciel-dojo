import { useEffect, useMemo, useRef, useState } from 'react'
import { charCount, chunks, SPEED_PASSAGES, TARGET_CPM, type SpeedPassage } from '../data/speed'
import { catLine, CAT_NAME, chime, meow, victoryRun, type CatName } from '../lib/cats'
import { levelMatch } from '../lib/gen'
import type { SpeedLog, UserData } from '../lib/progress'
import type { View } from '../types'
import { Cat } from './Cat'
import { LookupText } from './LookupText'

type Phase = 'ready' | 'reading' | 'questions' | 'result'

function shuffle<T>(a: T[]) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** Least-recently-read passage at the chosen level. */
function pickPassage(data: UserData): SpeedPassage {
  const pool = SPEED_PASSAGES.filter((p) => levelMatch(p.level, data.level))
  const last = new Map<string, number>()
  for (const s of data.speed ?? []) if (s.pid) last.set(s.pid, s.at)
  return [...pool].sort((a, b) => (last.get(a.id) ?? 0) - (last.get(b.id) ?? 0) || Math.random() - 0.5)[0]
}

export function SpeedRead({
  mode,
  pace: startPace,
  data,
  go,
  log,
}: {
  mode: 'timed' | 'pacer'
  pace: number
  data: UserData
  go: (v: View) => void
  log: (l: SpeedLog) => void
}) {
  const [passage, setPassage] = useState(() => pickPassage(data))
  const [phase, setPhase] = useState<Phase>('ready')
  const [pace, setPace] = useState(() => Math.max(60, Math.min(400, startPace)))
  const [t0, setT0] = useState(0)
  const [ms, setMs] = useState(0)
  const [now, setNow] = useState(0)
  const [chunkIdx, setChunkIdx] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const textRef = useRef<HTMLDivElement>(null)

  const level: 4 | 5 = passage.level
  const target = TARGET_CPM[level]
  const chars = useMemo(() => charCount(passage.text), [passage])
  const parts = useMemo(() => chunks(passage.text), [passage])
  const qs = useMemo(
    () =>
      passage.qs.map((q) => {
        const order = shuffle(q.choices.map((_, i) => i))
        return { q: q.q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
      }),
    [passage],
  )
  const prevBest = useMemo(
    () => Math.max(0, ...(data.speed ?? []).filter((s) => s.cpm && s.level === level && s.correct === s.total).map((s) => s.cpm!)),
    // only on mount / passage change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [passage],
  )

  // live clock while reading
  useEffect(() => {
    if (phase !== 'reading') return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [phase])

  // pacer: advance the highlight chunk by chunk at the chosen characters-per-minute
  useEffect(() => {
    if (mode !== 'pacer' || phase !== 'reading') return
    if (chunkIdx >= parts.length) {
      finishReading()
      return
    }
    const c = parts[chunkIdx]
    const wait = c === '\n' ? 120 : Math.max(180, (charCount(c) / pace) * 60_000)
    const t = setTimeout(() => setChunkIdx((i) => i + 1), wait)
    // keep the current phrase in view
    textRef.current?.querySelector('.pc-now')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, phase, chunkIdx, pace, parts])

  const start = () => {
    setT0(Date.now())
    setNow(Date.now())
    setChunkIdx(0)
    setPhase('reading')
  }
  function finishReading() {
    setMs(Date.now() - t0)
    setAnswers(qs.map(() => null))
    setPhase('questions')
  }

  const cpm = ms ? Math.round(chars / (ms / 60_000)) : 0
  const correct = answers.filter((a, i) => a === qs[i]?.answer).length
  const allAnswered = answers.length > 0 && answers.every((a) => a !== null)

  const submit = () => {
    const perfect = correct === qs.length
    chime(data.sound, perfect)
    log({ at: Date.now(), mode, pid: passage.id, level, cpm, pace: mode === 'pacer' ? pace : undefined, correct, total: qs.length })
    if (perfect && cpm > prevBest && prevBest > 0) {
      meow(data.sound)
      victoryRun(2)
    }
    setPhase('result')
  }

  const nextPace = correct === qs.length ? Math.round(pace * 1.1) : correct === 0 ? Math.round(pace * 0.9) : pace
  const again = () => {
    if (mode === 'pacer') setPace(Math.max(60, Math.min(400, nextPace)))
    setPassage(pickPassage({ ...data, speed: [...(data.speed ?? []), { at: Date.now(), mode, pid: passage.id, level, correct: 0, total: 0 }] }))
    setPhase('ready')
    setMs(0)
    setAnswers([])
  }

  const cat: CatName = correct === qs.length ? 'shuna' : 'beni'
  const elapsed = phase === 'reading' ? Math.max(0, now - t0) : ms
  const mmss = (m: number) => `${Math.floor(m / 60000)}:${String(Math.floor((m % 60000) / 1000)).padStart(2, '0')}`

  return (
    <main className="speed">
      <header className="quiz-top">
        <button className="back" onClick={() => go({ v: 'speed' })}>← back</button>
        <div className="quiz-title">
          <span className="kind-jp">{mode === 'timed' ? '速読タイム' : 'ペーサー'}</span>
          <span className="kind-en">{mode === 'timed' ? 'Timed read' : `Pacer · ${pace} chars/min`}</span>
        </div>
        <div className="quiz-count">{phase === 'reading' ? `⏱ ${mmss(elapsed)}` : `N${level}`}</div>
      </header>

      {phase === 'ready' && (
        <section className="card speed-ready">
          <Cat type="shuna" scale={5} bubble="よーい…" />
          <h2>{passage.title}</h2>
          <p className="fine">
            {chars} characters · target pace for N{level}: <b>{target}</b> chars/min
            {mode === 'pacer' && <> · pacer: <b>{pace}</b> chars/min</>}
          </p>
          <p>
            {mode === 'timed'
              ? 'Read at your normal test pace — don’t rush, don’t re-read. Tap “Done” the moment you finish. Two quick questions follow (the text will be hidden).'
              : 'Follow the highlight with your eyes. Keep moving forward with it — no going back. Two quick questions follow (the text will be hidden).'}
          </p>
          {mode === 'pacer' && (
            <label className="range">
              <span>Pacer speed: {pace} chars/min</span>
              <input type="range" min={60} max={400} step={10} value={pace} onChange={(e) => setPace(Number(e.target.value))} />
            </label>
          )}
          <button className="btn primary big" onClick={start}>Start reading</button>
        </section>
      )}

      {phase === 'reading' && (
        <>
          <article className={`card passage speed-text ${mode === 'pacer' ? 'pacer' : ''}`} ref={textRef}>
            <h3>{passage.title}</h3>
            {mode === 'timed' ? (
              <p>
                <LookupText text={passage.text} className="passage-text" />
              </p>
            ) : (
              <p className="passage-text">
                {parts.map((c, i) =>
                  c === '\n' ? (
                    <br key={i} />
                  ) : (
                    <span key={i} className={i < chunkIdx ? 'pc-past' : i === chunkIdx ? 'pc-now' : 'pc-next'}>
                      {c}
                    </span>
                  ),
                )}
              </p>
            )}
          </article>
          <div className="speed-bar">
            <span className="fine">{mode === 'timed' ? 'Tap Done the moment you finish' : `${Math.min(chunkIdx, parts.length)}/${parts.length} phrases`}</span>
            <button className="btn primary big" onClick={finishReading}>Done ✓</button>
          </div>
        </>
      )}

      {phase === 'questions' && (
        <section className="card">
          <p className="fine">
            Read in <b>{mmss(ms)}</b> — {cpm} chars/min. Now, from memory:
          </p>
          {qs.map((q, qi) => (
            <div key={qi} className="speed-q">
              <p className="prompt">
                <LookupText text={q.q} />
              </p>
              <div className="choices long" data-nolookup>
                {q.choices.map((c, ci) => (
                  <button
                    key={ci}
                    className={`choice ${answers[qi] === ci ? 'picked' : ''}`}
                    onClick={() => setAnswers((a) => a.map((v, j) => (j === qi ? ci : v)))}
                  >
                    <span className="num">{ci + 1}</span>
                    <span className="txt">{c}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="btn primary big" disabled={!allAnswered} onClick={submit}>Check</button>
        </section>
      )}

      {phase === 'result' && (
        <section className="card speed-result">
          <Cat type={cat} scale={6} mood={correct === qs.length ? 'happy' : correct ? 'idle' : 'sad'} bubble={correct === qs.length ? (cpm >= target ? 'はやい！' : 'いいね！') : 'mrrp…'} />
          <p className="big-score">
            {cpm}
            <span> chars/min</span>
          </p>
          <div className="res-stats">
            <span>
              <b>
                {correct}/{qs.length}
              </b>{' '}
              understood
            </span>
            <span>
              target <b>{target}</b>
            </span>
            <span>
              best <b>{Math.max(prevBest, correct === qs.length ? cpm : 0) || '—'}</b>
            </span>
          </div>
          <div className="meter speed-meter" aria-label={`${cpm} of ${target} target`}>
            <i style={{ width: `${Math.min(100, (100 * cpm) / target)}%` }} />
          </div>
          <p className={`cat-says cs-${cat}`}>
            <b>{CAT_NAME[cat]}</b>{' '}
            {correct < qs.length
              ? correct === 0
                ? 'Too fast to catch the meaning — slow down a little. Understanding first, then speed.'
                : catLine('good', cat)
              : cpm >= target
                ? `${cpm} chars/min — that’s test pace or better! ${catLine('great', cat)}`
                : `Understood it all. ${target - cpm} more chars/min to reach test pace.`}
          </p>
          {qs.map((q, qi) =>
            answers[qi] !== q.answer ? (
              <p key={qi} className="explain">
                ✗ <LookupText text={q.q} /> → <b className="ok"><LookupText text={q.choices[q.answer]} /></b>
              </p>
            ) : null,
          )}
          {mode === 'pacer' && nextPace !== pace && (
            <p className="fine">Next pacer speed: {Math.max(60, Math.min(400, nextPace))} chars/min ({nextPace > pace ? 'up' : 'down'} 10%)</p>
          )}
          <div className="res-actions">
            <button className="btn primary big" onClick={again}>Next passage</button>
            <button className="btn big" onClick={() => go({ v: 'speed' })}>Done</button>
          </div>
        </section>
      )}
    </main>
  )
}
