import { useState } from 'react'
import { TARGET_CPM } from '../data/speedReading'
import type { UserData } from '../lib/progress'
import { levelNum } from '../lib/level'
import type { View } from '../types'
import { Cat } from '../components/Cat'

export function SpeedHub({ data, go }: { data: UserData; go: (v: View) => void }) {
  const level = levelNum(data.level)
  const target = TARGET_CPM[level]
  const reads = (data.speed ?? []).filter((s) => s.cpm && s.level === level)
  const good = reads.filter((s) => s.correct === s.total)
  const best = good.length ? Math.max(...good.map((s) => s.cpm!)) : 0
  const recent = reads.slice(-12)
  const last = recent.at(-1)
  const lastPacer = [...reads].reverse().find((s) => s.mode === 'pacer')
  const rawPace = lastPacer?.pace
    ? Math.round(lastPacer.correct === lastPacer.total ? lastPacer.pace * 1.1 : lastPacer.correct === 0 ? lastPacer.pace * 0.9 : lastPacer.pace)
    : Math.max(80, Math.round(((last?.cpm ?? target * 0.7) * 1.1) / 10) * 10)
  const suggestedPace = Math.max(60, Math.min(400, Math.round(rawPace / 10) * 10))
  const flash = (data.speed ?? []).filter((s) => s.mode === 'flash')
  const [hover, setHover] = useState<number | null>(null)

  // chart: chars/min per attempt, single series, with the target line
  const W = 520
  const H = 150
  const pad = { l: 34, r: 10, t: 12, b: 22 }
  const maxY = Math.max(target * 1.3, ...recent.map((s) => s.cpm!))
  const x = (i: number) => pad.l + (recent.length > 1 ? (i * (W - pad.l - pad.r)) / (recent.length - 1) : (W - pad.l - pad.r) / 2)
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / maxY)

  return (
    <main className="setup">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <header className="card setup-head sec-speed">
        <span className="sec-icon big" aria-hidden>速</span>
        <div>
          <h1>
            速読 <small>Reading speed</small>
          </h1>
          <p>
            Paper 2 gives 55 minutes for grammar <i>and</i> reading together — running out of time on the reading is one of the most common
            ways to lose points. Test pace for N{level} is about <b>{target} characters per minute</b> while still understanding.
          </p>
        </div>
      </header>

      <section className="card speed-stats">
        <div className="tiles">
          <div className="tile">
            <span className="num">{last?.cpm ?? '—'}</span>
            <span className="lbl">last chars/min</span>
          </div>
          <div className="tile">
            <span className="num">{best || '—'}</span>
            <span className="lbl">best (fully understood)</span>
          </div>
          <div className="tile">
            <span className="num">{target}</span>
            <span className="lbl">test pace N{level}</span>
          </div>
          <div className="tile">
            <span className="num">{data.flashMs ?? 900}</span>
            <span className="lbl">word-flash ms</span>
          </div>
        </div>
        {recent.length > 0 ? (
          <div className="chart-wrap">
            <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Reading speed per attempt, characters per minute">
              <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} className="target" />
              <text x={W - pad.r} y={y(target) - 4} className="axis" textAnchor="end">test pace {target}</text>
              {[0, Math.round(maxY / 2), Math.round(maxY)].map((v) => (
                <text key={v} x={pad.l - 6} y={y(v) + 3} className="axis" textAnchor="end">{v}</text>
              ))}
              <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="base" />
              {recent.length > 1 && <polyline className="line" points={recent.map((s, i) => `${x(i)},${y(s.cpm!)}`).join(' ')} />}
              {recent.map((s, i) => (
                <g key={s.at} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <circle cx={x(i)} cy={y(s.cpm!)} r={14} className="hit" />
                  <circle cx={x(i)} cy={y(s.cpm!)} r={hover === i ? 6 : 4.5} className={`dot ${s.correct === s.total ? '' : 'miss'}`} />
                </g>
              ))}
            </svg>
            {hover !== null && recent[hover] && (
              <div className="tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
                <b>{recent[hover].cpm} chars/min</b>
                <span>{recent[hover].mode === 'pacer' ? `pacer ${recent[hover].pace}` : 'timed read'}</span>
                <span>
                  understood {recent[hover].correct}/{recent[hover].total}
                </span>
              </div>
            )}
            <p className="fine">Hollow dots = missed a comprehension question (doesn’t count toward your best).</p>
          </div>
        ) : (
          <p className="fine">Your reading speed chart appears here after your first timed read.</p>
        )}
      </section>

      <div className="papers">
        <div className="card paper">
          <h2>⏱ Timed read</h2>
          <p className="paper-en">Measure your real speed</p>
          <p>Read a passage at test pace, tap Done, answer 2 questions from memory. Do this first to find your baseline.</p>
          <button className="btn primary" onClick={() => go({ v: 'speedread', mode: 'timed', pace: 0, key: Date.now() })}>Start timed read</button>
        </div>
        <div className="card paper">
          <h2>➡ Pacer</h2>
          <p className="paper-en">Train forward reading</p>
          <p>
            A highlight moves phrase by phrase at <b>{suggestedPace}</b> chars/min. No going back. Pace rises 10% each time you understand
            everything.
          </p>
          <button className="btn primary" onClick={() => go({ v: 'speedread', mode: 'pacer', pace: suggestedPace, key: Date.now() })}>Start pacer</button>
        </div>
        <div className="card paper">
          <h2>⚡ Word flash</h2>
          <p className="paper-en">Instant word recognition</p>
          <p>
            Words flash for {data.flashMs ?? 900} ms — pick the meaning. Gets faster as you improve. {flash.length ? `${flash.length} rounds done.` : ''}
          </p>
          <button className="btn primary" onClick={() => go({ v: 'flashwords', key: Date.now() })}>Start word flash</button>
        </div>
      </div>

      <section className="card speed-tips">
        <Cat type="shuna" scale={4} />
        <ul className="tips">
          <li><b>Read in chunks, not characters.</b> Let your eyes jump phrase to phrase — 「駅の前に」「新しいパン屋が」「できました」.</li>
          <li><b>Don’t go back.</b> Re-reading is the #1 time sink. Keep going; the meaning usually becomes clear.</li>
          <li><b>On the test, read the question first,</b> then the passage, so you know what to look for.</li>
          <li>A good plan: 1 timed read to warm up → 2 pacer rounds → 1 word-flash round. About 10 minutes.</li>
        </ul>
      </section>
    </main>
  )
}
