import { useState } from 'react'
import { KIND_INFO, SECTION_INFO } from '../data/format'
import type { Kind, Section } from '../data/types'
import { exportBackup, type Session } from '../lib/auth'
import { byId, questionsFor } from '../lib/gen'
import { accuracy, dayKey, dayStreak, mastered, type UserData } from '../lib/progress'
import type { View } from '../types'
import { Rich } from './Rich'
import { PasswordSettings, type PasswordTools } from './PasswordHelp'
import { SyncBadge } from './SyncBadge'
import type { SyncState } from '../lib/sync'
import { cloudEnabled } from '../lib/cloud'

const SECTIONS: Section[] = ['kanji', 'vocab', 'grammar', 'reading', 'listening']

export function Stats({
  data,
  session,
  sync,
  syncNow,
  go,
  setData,
  logout, password }: {
  data: UserData
  session: Session
  password: PasswordTools
  sync: SyncState
  syncNow: () => void
  go: (v: View) => void
  setData: (f: (d: UserData) => UserData) => void
  logout: () => void
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const all = questionsFor(data.level)
  const acc = accuracy(all, data)
  const totalAnswered = Object.values(data.days).reduce((s, d) => s + d.n, 0)
  const msItems = Object.values(data.items).filter((i) => i.t > 0)
  const avgMs = msItems.length ? msItems.reduce((s, i) => s + i.t / i.s, 0) / msItems.length : 0

  // last 14 days
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (13 - i))
    const k = dayKey(d.getTime())
    return { k, label: `${d.getMonth() + 1}/${d.getDate()}`, wd: '日月火水木金土'[d.getDay()], ...(data.days[k] ?? { n: 0, c: 0 }) }
  })
  const maxN = Math.max(10, ...days.map((d) => d.n))

  // weakest items: seen ≥ 2, lowest accuracy
  const qmap = byId()
  const weak = Object.entries(data.items)
    .filter(([id, s]) => s.s >= 2 && qmap.has(id) && s.c / s.s < 0.75)
    .sort((a, b) => a[1].c / a[1].s - b[1].c / b[1].s || b[1].s - a[1].s)
    .slice(0, 10)

  const kinds = Object.keys(KIND_INFO) as Kind[]

  const download = () => {
    const blob = new Blob([exportBackup(session)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `ciel-jlpt-${session.user}-${dayKey()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  // chart geometry
  const narrow = typeof window !== 'undefined' && window.innerWidth < 560
  const W = narrow ? 340 : 560
  const H = narrow ? 190 : 150
  const pad = { l: 28, r: 6, t: 10, b: 30 }
  const bw = (W - pad.l - pad.r) / days.length
  const y = (n: number) => pad.t + (H - pad.t - pad.b) * (1 - n / maxN)

  return (
    <main className="stats">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <h1 className="page-h">成績 · Performance <small>{data.level}</small></h1>

      <div className="tiles">
        <div className="card tile"><span className="num">{totalAnswered}</span><span className="lbl">answers all-time</span></div>
        <div className="card tile"><span className="num">{acc.seen ? Math.round(acc.pct * 100) : 0}%</span><span className="lbl">accuracy ({data.level})</span></div>
        <div className="card tile"><span className="num">{mastered(all, data)}</span><span className="lbl">mastered of {all.length}</span></div>
        <div className="card tile"><span className="num">{dayStreak(data)}</span><span className="lbl">day streak</span></div>
        <div className="card tile"><span className="num">{avgMs ? (avgMs / 1000).toFixed(1) + 's' : '—'}</span><span className="lbl">avg answer time</span></div>
        <div className="card tile"><span className="num">{data.sessions.length}</span><span className="lbl">sessions</span></div>
      </div>

      <section className="card">
        <h2 className="h-mini">Answers per day · last 14 days</h2>
        <div className="chart-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Answers per day for the last 14 days">
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={pad.l} x2={W - pad.r} y1={y(maxN * f)} y2={y(maxN * f)} className="grid" />
                <text x={pad.l - 6} y={y(maxN * f) + 3} className="axis" textAnchor="end">{Math.round(maxN * f)}</text>
              </g>
            ))}
            {days.map((d, i) => {
              const x = pad.l + i * bw
              const h = Math.max(0, y(0) - y(d.n))
              return (
                <g key={d.k} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
                  <rect x={x} y={pad.t} width={bw} height={H - pad.t - pad.b} className="hit" />
                  {d.n > 0 && <path d={roundTop(x + 3, y(d.n), bw - 6, h, 4)} className={`bar ${hover === i ? 'hl' : ''}`} />}
                  {(narrow ? i % 3 === 1 : i % 2 === 1 || i === 13) && (
                    <text x={x + bw / 2} y={H - pad.b + 14} className="axis" textAnchor="middle">{d.label}</text>
                  )}
                </g>
              )
            })}
            <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="base" />
          </svg>
          {hover !== null && (
            <div className="tip" style={{ left: `${((pad.l + hover * bw + bw / 2) / W) * 100}%` }}>
              <b>{days[hover].label}（{days[hover].wd}）</b>
              <span>{days[hover].n} answers</span>
              <span>{days[hover].n ? Math.round((100 * days[hover].c) / days[hover].n) + '% correct' : '—'}</span>
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <h2 className="h-mini">By section</h2>
        <ul className="bars">
          {SECTIONS.map((s) => {
            const pool = questionsFor(data.level, s)
            const a = accuracy(pool, data)
            const m = mastered(pool, data)
            return (
              <li key={s}>
                <span className="bar-lbl">{SECTION_INFO[s].jp}</span>
                <span className="meter" title={`${Math.round(a.pct * 100)}% correct`}><i style={{ width: `${a.pct * 100}%` }} /></span>
                <span className="bar-val">{a.seen ? `${Math.round(a.pct * 100)}%` : '—'} <small>· {m}/{pool.length}★</small></span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card">
        <h2 className="h-mini">By question type (問題)</h2>
        <table className="kt">
          <thead>
            <tr><th>Type</th><th className="hide-sm">Answered</th><th>Accuracy</th><th>Mastered</th></tr>
          </thead>
          <tbody>
            {kinds.map((k) => {
              const pool = questionsFor(data.level, undefined, [k])
              if (!pool.length) return null
              const a = accuracy(pool, data)
              return (
                <tr key={k}>
                  <td><b>{KIND_INFO[k].jp}</b> <small>{KIND_INFO[k].en}</small></td>
                  <td className="hide-sm">{a.seen}</td>
                  <td className={a.seen ? (a.pct >= 0.8 ? 'good' : a.pct < 0.6 ? 'bad' : '') : ''}>{a.seen ? `${Math.round(a.pct * 100)}%` : '—'}</td>
                  <td>{mastered(pool, data)}/{pool.length}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      {weak.length > 0 && (
        <section className="card">
          <h2 className="h-mini">Trickiest items for you</h2>
          <ol className="missed">
            {weak.map(([id, s]) => {
              const q = qmap.get(id)!
              return (
                <li key={id}>
                  <p className="m-prompt">
                    {q.display && q.section === 'kanji' ? <b className="m-disp">{q.display}</b> : null}
                    <Rich text={q.prompt.split('\n')[0]} />
                  </p>
                  <p className="m-ans">
                    <span className="ok">✓ {q.choices[q.answer]}</span>
                    <span className="muted">{s.c}/{s.s} correct</span>
                  </p>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {data.mocks.length > 0 && (
        <section className="card">
          <h2 className="h-mini">Mock exam history</h2>
          <table className="kt">
            <thead><tr><th>Date</th><th>Paper</th><th>Score</th></tr></thead>
            <tbody>
              {[...data.mocks].reverse().map((m) => (
                <tr key={m.at}>
                  <td>{new Date(m.at).toLocaleDateString()}</td>
                  <td>N{m.level} {m.paper === 'p1' ? '文字・語彙' : m.paper === 'p2' ? '文法・読解' : '聴解'}</td>
                  <td>{m.correct}/{m.total} ({Math.round((100 * m.correct) / m.total)}%)</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="card settings">
        <h2 className="h-mini">Settings</h2>
        <div className="sync-row">
          <SyncBadge sync={sync} />
          {cloudEnabled && sync.status !== 'relogin' && sync.status !== 'changed' && (
            <button className="btn" onClick={syncNow}>⟳ Sync now</button>
          )}
        </div>
        <p className="fine">
          {sync.msg ??
            (cloudEnabled
              ? 'Cloud sync is on: log in with the same username and password on any device and your progress follows you. It is encrypted before it leaves this device — the server only ever stores scrambled data.'
              : 'Progress is saved on this device. Use the backup below to move it to another device.')}
        </p>
        <label className="check">
          <input type="checkbox" checked={data.sound} onChange={(e) => setData((d) => ({ ...d, sound: e.target.checked }))} />
          <span>Sound effects &amp; meows</span>
        </label>
        <div>
          <p className="fine" style={{ margin: '0 0 4px' }}>Kanji style</p>
          <div className="jp-pick" role="radiogroup" aria-label="Kanji style">
            {(
              [
                ['textbook', 'Textbook 教科書体', 'clearest strokes', "'Klee One'", 600],
                ['print', 'Test print 明朝', 'like the booklet', "'BIZ UDPMincho'", 400],
                ['gothic', 'Gothic', 'plain & bold', "'BIZ UDPGothic'", 400],
              ] as const
            ).map(([id, name, hint, font, w]) => (
              <button
                key={id}
                role="radio"
                aria-pressed={(data.jpFont ?? 'textbook') === id}
                aria-checked={(data.jpFont ?? 'textbook') === id}
                onClick={() => setData((d) => ({ ...d, jpFont: id }))}
              >
                <span className="sample" style={{ fontFamily: font, fontWeight: w }}>洋</span>
                <span>{name}</span>
                <small>{hint}</small>
              </button>
            ))}
          </div>
          <p className="fine" style={{ margin: '4px 0 0' }}>
            The real test is printed in 明朝 (Mincho), where some strokes run together (like the 氵 in 洋). Textbook style shows each stroke the way you write it. Try Test print in the last day or two to get used to the booklet.
          </p>
        </div>
        <label className="range">
          <span>Listening speed: {data.speechRate.toFixed(2)}×</span>
          <input type="range" min={0.6} max={1.2} step={0.05} value={data.speechRate} onChange={(e) => setData((d) => ({ ...d, speechRate: Number(e.target.value) }))} />
        </label>
        <PasswordSettings {...password} />
        <div className="row-btns">
          <button className="btn" onClick={download}>⬇ Download encrypted backup</button>
          <button className="btn" onClick={logout}>Log out</button>
          {confirmReset ? (
            <button
              className="btn danger"
              onClick={() => {
                setData((d) => ({ ...d, items: {}, sessions: [], days: {}, mocks: [], bestStreak: 0 }))
                setConfirmReset(false)
              }}
            >
              Really erase all progress?
            </button>
          ) : (
            <button className="btn ghost" onClick={() => setConfirmReset(true)}>Reset progress…</button>
          )}
        </div>
        <p className="fine">Backups are encrypted with the password you had when you made them. Restore one from the login screen on any device.</p>
      </section>
    </main>
  )
}

function roundTop(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h)
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`
}
