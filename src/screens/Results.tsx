import { useEffect, useState } from 'react'
import { KIND_INFO, PASS } from '../data/format'
import type { Kind } from '../data/types'
import { CAT_NAME, catLine, meow, spawnCat, victoryRun, type LineKind } from '../lib/cats'
import type { QuizResult, View } from '../types'
import { Cat } from '../components/Cat'
import { Explain } from '../components/Explain'
import { LookupText } from '../components/LookupText'
import { Fetch } from '../components/Fetch'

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
  const [show, setShow] = useState<'missed' | 'all'>(missed.length ? 'missed' : 'all')
  const shown = scored.map((a, i) => ({ a, no: i + 1 })).filter(({ a }) => show === 'all' || !a.correct)

  const byKind = new Map<Kind, [number, number]>()
  for (const a of scored) {
    const v = byKind.get(a.q.kind) ?? [0, 0]
    byKind.set(a.q.kind, [v[0] + (a.correct ? 1 : 0), v[1] + 1])
  }

  // N3 scores Language Knowledge (vocab + grammar) and Reading separately, 60 points each
  const part = (secs: string[]) => {
    const xs = scored.filter((a) => secs.includes(a.q.section))
    return xs.length ? xs.filter((a) => a.correct).length / xs.length : null
  }
  const n3 = cfg.level === 3
  const lkPct = part(['vocab', 'grammar'])
  const readPct = part(['reading'])
  const mockPassed =
    cfg.mode === 'mock' && cfg.level
      ? cfg.paper?.scoring === 'listen'
        ? Math.round(pct * 60) >= PASS[cfg.level].listen
        : n3
          ? (lkPct === null || Math.round(lkPct * 60) >= PASS[3].lk) && (readPct === null || Math.round(readPct * 60) >= PASS[3].reading!)
          : Math.round(pct * 120) >= PASS[cfg.level].lk
      : false
  // victorious = 80%+ on a real session, any perfect run of 3+, or clearing a mock paper's minimum
  const victorious = (pct >= 0.8 && n >= 5) || (pct === 1 && n >= 3) || (mockPassed && pct >= 0.6)
  const tier: LineKind = victorious ? 'great' : pct >= 0.5 ? 'good' : 'low'
  const [lines] = useState(() => ({ shuna: catLine(tier, 'shuna'), beni: catLine(tier, 'beni') }))

  useEffect(() => {
    if (!victorious) return
    meow(sound)
    victoryRun(pct === 1 ? 4 : 3)
    const t = setTimeout(() => meow(sound), 900)
    return () => clearTimeout(t)
  }, [victorious, pct, sound])

  const mood = pct >= 0.8 ? 'happy' : pct >= 0.5 ? 'idle' : 'sad'
  const line = pct === 1 ? 'かんぺき！ Perfect!' : victorious ? 'しょうり！ Victory!' : pct >= 0.6 ? 'いいね！ Getting there.' : 'だいじょうぶ — keep going!'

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
    } else if (n3) {
      const lk = lkPct === null ? null : Math.round(lkPct * 60)
      const rd = readPct === null ? null : Math.round(readPct * 60)
      mockNote = (
        <>
          {lk !== null && (
            <p className={`mock-score ${lk >= p.lk ? 'pass' : 'fail'}`}>
              Language Knowledge (vocab + grammar) estimate: <b>{lk}/60</b> (sectional minimum {p.lk}). A safe target is ≥ 40.
            </p>
          )}
          {rd !== null && (
            <p className={`mock-score ${rd >= p.reading! ? 'pass' : 'fail'}`}>
              Reading estimate: <b>{rd}/60</b> (sectional minimum {p.reading}). A safe target is ≥ 40.
            </p>
          )}
          <p className="fine">To pass N3 you need {p.total}/180 overall across all three sections.</p>
        </>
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
        <div className="res-cats">
          <Cat
            type="shuna"
            scale={7}
            mood={mood}
            bubble={victorious ? 'えらい！' : pct >= 0.5 ? 'にゃ' : 'mrrp…'}
            onClick={() => { meow(sound); spawnCat('shuna', victorious ? 'やったー！' : undefined, { dur: 2000, hop: true, scale: 5 }) }}
          />
          <Cat
            type="beni"
            scale={7}
            flip
            mood={mood}
            bubble={victorious ? 'ばんざい！' : undefined}
            onClick={() => { meow(sound); spawnCat('beni', victorious ? 'にゃっほー！' : undefined, { dur: 2000, hop: true, scale: 5 }) }}
          />
        </div>
        <h1>{line}</h1>
        <div className="cat-quotes">
          <p className="cat-says cs-shuna"><b>{CAT_NAME.shuna}</b> {lines.shuna}</p>
          <p className="cat-says cs-beni"><b>{CAT_NAME.beni}</b> {lines.beni}</p>
        </div>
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
          {victorious && (
            <button className="btn big" onClick={() => { meow(sound); victoryRun(2) }}>🐾 Victory lap!</button>
          )}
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

      <section className="card review">
        <div className="review-head">
          <h2 className="h-mini">Answers &amp; explanations</h2>
          <div className="chips" role="tablist">
            <button className={`chip ${show === 'missed' ? 'on' : ''}`} onClick={() => setShow('missed')} disabled={!missed.length}>
              Missed ({missed.length})
            </button>
            <button className={`chip ${show === 'all' ? 'on' : ''}`} onClick={() => setShow('all')}>
              All ({n})
            </button>
          </div>
        </div>
        {shown.length === 0 && <p className="fine">Nothing missed — every answer was right! Tap “All” to read the explanations anyway.</p>}
        <ol className="review-list">
          {shown.map(({ a, no }) => (
            <li key={a.q.id} className={a.correct ? 'r-ok' : 'r-ng'}>
              <div className="r-top">
                <span className="r-no">{no}</span>
                <span className={`r-mark ${a.correct ? 'ok' : 'ng'}`}>{a.correct ? '✓' : '✗'}</span>
                <span className="r-kind">{KIND_INFO[a.q.kind].jp}</span>
              </div>
              {a.q.passageTitle && <p className="fine">「{a.q.passageTitle}」</p>}
              {!a.q.prompt.includes('（　）') && (
                <p className="m-prompt">
                  {a.q.display && a.q.section === 'kanji' ? <b className="m-disp">{a.q.display}</b> : null}
                  <LookupText text={a.q.prompt} />
                </p>
              )}
              <p className="m-ans">
                <span className="ok">✓ <LookupText text={a.q.choices[a.q.answer]} /></span>
                {!a.correct && (a.chosen >= 0 ? <span className="ng">✗ <LookupText text={a.q.choices[a.chosen]} /></span> : <span className="ng">✗ (no answer)</span>)}
              </p>
              <Explain q={a.q} chosen={a.chosen >= 0 ? a.chosen : undefined} />
            </li>
          ))}
        </ol>
        {missed.length > 0 && (
          <div className="res-actions">
            <button
              className="btn primary"
              onClick={() =>
                go({
                  v: 'quiz',
                  key: Date.now(),
                  cfg: { mode: 'review', title: 'Missed questions', questions: missed.map((a) => a.q), perQ: null, section: cfg.section },
                })
              }
            >
              Practice the {missed.length} missed again
            </button>
          </div>
        )}
      </section>
      <Fetch sound={sound} />
    </main>
  )
}
