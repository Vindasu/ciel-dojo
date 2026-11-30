import { useEffect } from 'react'
import { KIND_INFO, PASS } from '../data/format'
import type { Kind } from '../data/types'
import { catParade, meow } from '../lib/cats'
import type { QuizResult, View } from '../types'
import { Cat } from './Cat'
import { Rich } from './Rich'

export function Results({ res, sound, go, again }: { res: QuizResult; sound: boolean; go: (v: View) => void; again: () => void }) {
  const { answers, cfg } = res
  // count each question once (first attempt) for the score; re-queued repeats are practice
  const first = new Map<string, (typeof answers)[number]>()
  for (const a of answers) if (!first.has(a.q.id)) first.set(a.q.id, a)
  const scored = [...first.values()]
  const n = scored.length
  const c = scored.filter((a) => a.correct).length
  const pct = n ? c / n : 0
  const timed = answers.filter((a) => a.ms > 0)
  const avg = timed.length ? timed.reduce((s, a) => s + a.ms, 0) / timed.length / 1000 : 0
  const missed = scored.filter((a) => !a.correct)

  const byKind = new Map<Kind, [number, number]>()
  for (const a of scored) {
    const v = byKind.get(a.q.kind) ?? [0, 0]
    byKind.set(a.q.kind, [v[0] + (a.correct ? 1 : 0), v[1] + 1])
  }

  useEffect(() => {
    if (pct >= 0.8 && n >= 5) {
      meow(sound)
      catParade(pct === 1 ? 10 : 6)
    }
  }, [pct, n, sound])

  const mood = pct >= 0.8 ? 'happy' : pct >= 0.5 ? 'idle' : 'sad'
  const line = pct === 1 ? 'かんぺき！ Perfect!' : pct >= 0.8 ? 'すごい！ Great job!' : pct >= 0.6 ? 'いいね！ Getting there.' : 'だいじょうぶ — the cats believe in you.'

  // Mock: rough scaled estimate for the scoring section this paper feeds.
  let mockNote: React.ReactNode = null
  if (cfg.mode === 'mock' && cfg.paper && cfg.level) {
    const p = PASS[cfg.level]
    if (cfg.paper.scoring === 'listen') {
      const est = Math.round(pct * 60)
      mockNote = (
        <p className={`mock-score ${est >= p.listen ? 'pass' : 'fail'}`}>
          Listening estimate: <b>{est}/60</b> (sectional minimum {p.listen}). A safe target is ≥ 40.
        </p>
      )
    } else {
      const est = Math.round(pct * 120)
      mockNote = (
        <p className={`mock-score ${est >= p.lk ? 'pass' : 'fail'}`}>
          Language Knowledge + Reading estimate if you scored like this on both papers: <b>{est}/120</b> (sectional minimum {p.lk}). To pass overall you need {p.total}/180 — aim for ≥ 75/120 here.
        </p>
      )
    }
  }

  return (
    <main className="results">
      <section className="card res-hero">
        <Cat type={pct >= 0.5 ? 'shuna' : 'beni'} scale={7} mood={mood} bubble={pct >= 0.8 ? 'えらい！' : pct >= 0.5 ? 'にゃ' : 'mrrp…'} />
        <h1>{line}</h1>
        <p className="big-score">
          {c}<span>/{n}</span>
        </p>
        <div className="res-stats">
          <span><b>{Math.round(pct * 100)}%</b> accuracy</span>
          {avg > 0 && <span><b>{avg.toFixed(1)}s</b> avg answer</span>}
          {cfg.mode !== 'mock' && <span><b>{res.bestStreak}</b> best streak</span>}
        </div>
        {mockNote}
        <div className="res-actions">
          <button className="btn primary big" onClick={again}>Go again</button>
          <button className="btn big" onClick={() => go({ v: 'home' })}>Home</button>
        </div>
      </section>

      {byKind.size > 1 && (
        <section className="card">
          <h2 className="h-mini">By question type</h2>
          <ul className="bars">
            {[...byKind.entries()].map(([k, [cc, nn]]) => (
              <li key={k}>
                <span className="bar-lbl">{KIND_INFO[k].jp}</span>
                <span className="meter"><i style={{ width: `${(100 * cc) / nn}%` }} /></span>
                <span className="bar-val">{cc}/{nn}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {missed.length > 0 && (
        <section className="card">
          <h2 className="h-mini">Review what you missed ({missed.length})</h2>
          <ol className="missed">
            {missed.map((a, i) => (
              <li key={i}>
                <p className="m-prompt">
                  {a.q.display && a.q.section === 'kanji' ? <b className="m-disp">{a.q.display}</b> : null}
                  <Rich text={a.q.prompt} />
                </p>
                <p className="m-ans">
                  <span className="ok">✓ {a.q.choices[a.q.answer]}</span>
                  {a.chosen >= 0 ? <span className="ng">✗ {a.q.choices[a.chosen]}</span> : <span className="ng">✗ (no answer)</span>}
                </p>
                {a.q.explain && <Rich text={a.q.explain} className="explain" />}
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  )
}
