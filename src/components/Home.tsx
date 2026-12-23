import { EXAM_DATE, EXAM_LABEL, SECTION_INFO } from '../data/format'
import type { LevelPick, Section } from '../data/types'
import { CAT_NAME, meow, spawnCat } from '../lib/cats'
import { questionsFor } from '../lib/gen'
import { accuracy, dayKey, dayStreak, dueCount, mastered, pickSession, type UserData } from '../lib/progress'
import type { QuizCfg, View } from '../types'
import { Cat } from './Cat'
import { Fetch } from './Fetch'
import { SyncBadge } from './SyncBadge'
import type { SyncState } from '../lib/sync'

const SECTIONS: Section[] = ['kanji', 'vocab', 'grammar', 'reading', 'listening']

export function Home({
  user,
  data,
  sync,
  setLevel,
  toggleTheme,
  go,
  onLogout,
  start,
}: {
  user: string
  data: UserData
  sync: SyncState
  setLevel: (l: LevelPick) => void
  toggleTheme: () => void
  go: (v: View) => void
  onLogout: () => void
  start: (cfg: QuizCfg) => void
}) {
  const days = Math.ceil((EXAM_DATE.getTime() - Date.now()) / 86_400_000)
  const today = data.days[dayKey()] ?? { n: 0, c: 0 }
  const streak = dayStreak(data)
  const all = questionsFor(data.level)
  const due = dueCount(all, data)
  const mistakes = all.filter((q) => (data.items[q.id]?.s ?? 0) > 0 && (data.items[q.id]?.b ?? 0) <= 1).length

  const tip: [keyof typeof CAT_NAME, string] =
    days === 1
      ? ['shuna', 'The test is tomorrow. Light review, pack your 受験票, and sleep early. That is an order.']
      : days <= 0
        ? ['beni', 'You did it!! Whatever happens, we are SO proud of you!']
        : today.n === 0
          ? ['beni', 'Ooh, a fresh day! One quick rapid-fire round? Pleeease?']
          : mistakes > 0
            ? ['shuna', `I have been guarding your ${mistakes} tricky ones. Review them before they escape.`]
            : due > 0
              ? ['shuna', `${due} cards are due. Shuna-chan is watching.`]
              : ['beni', `${today.n} answers today! Benimaru-kun is doing happy zoomies.`]

  const rapidMix = () =>
    start({
      mode: 'mix',
      title: 'Rapid-fire mix',
      // exam-format questions only (the kanji meaning drills aren't on the test)
      questions: pickSession(all.filter((q) => q.section !== 'listening' && q.section !== 'kanji' && !q.passage), data, 20),
      perQ: 20,
    })
  // today's focus: the weakest section she has tried (or the first one not started)
  const focus = (() => {
    const rows = SECTIONS.map((s) => {
      const pool = questionsFor(data.level, s)
      return { s, pool, acc: accuracy(pool, data) }
    })
    const tried = rows.filter((r) => r.acc.seen >= 5).sort((a, b) => a.acc.pct - b.acc.pct)
    return tried[0] ?? rows.find((r) => r.acc.seen === 0) ?? rows[0]
  })()
  const plan =
    days >= 6
      ? 'Take one mock paper today to see where you stand, then review what you missed.'
      : days === 5
        ? 'Listening day: a listening mock paper, then kanji flashcards.'
        : days === 4
          ? 'Drill your weakest section, then 2 timed reads in 速読.'
          : days === 3
            ? 'Dress rehearsal: all three mock papers back to back, with short breaks.'
            : days === 2
              ? 'Review mistakes only — no new material. Read the test-day guide.'
              : days === 1
                ? 'Light review only. Pack your 受験票, ID and pencils tonight.'
                : ''
  const drillFocus = () =>
    start({
      mode: 'drill',
      title: `Focus: ${SECTION_INFO[focus.s].en}`,
      section: focus.s,
      questions: pickSession(focus.pool, data, 15),
      perQ: null,
    })
  const review = () =>
    start({ mode: 'review', title: 'Review mistakes', questions: pickSession(all, data, 25, true), perQ: null })

  return (
    <main className="home">
      <header className="top">
        <div className="who">
          <span className="hello">おかえり、</span>
          <b>{user}</b>
          <SyncBadge sync={sync} onClick={() => (sync.status === 'relogin' ? onLogout() : go({ v: 'stats' }))} />
        </div>
        <div className="top-right">
        <button
          className="theme-btn"
          onClick={toggleTheme}
          aria-label={data.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={data.theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {data.theme === 'light' ? '☾' : '☀'}
        </button>
        <div className="levelbox" role="radiogroup" aria-label="JLPT level">
          {(['N5', 'N4', 'N4+N5', 'N3'] as LevelPick[]).map((l) => (
            <button key={l} role="radio" aria-checked={data.level === l} className={data.level === l ? 'on' : ''} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
        </div>
      </header>

      {sync.status === 'relogin' && (
        <section className="card relogin">
          <p>
            <b>Turn on cloud sync:</b> log in once more so your progress can follow you to other devices. Nothing is lost — it’s all saved here.
          </p>
          <button className="btn primary" onClick={onLogout}>Log in again</button>
        </section>
      )}
      <section className="hero card">
        <div className="hero-cats">
          <Cat type="shuna" scale={6} bubble={days > 0 ? `あと${days}日！` : days === 0 ? 'きょう！' : 'おつかれ！'} onClick={() => { meow(data.sound); spawnCat('shuna') }} />
          <Cat type="beni" scale={6} flip onClick={() => { meow(data.sound); spawnCat('beni') }} />
        </div>
        <div className="hero-stats">
          <div className="stat">
            <span className="num">{days > 0 ? days : '—'}</span>
            <span className="lbl">days to N3 · {EXAM_LABEL}</span>
          </div>
          <div className="stat">
            <span className="num">{streak}</span>
            <span className="lbl">day streak</span>
          </div>
          <div className="stat">
            <span className="num">{today.n}</span>
            <span className="lbl">answered today{today.n ? ` · ${Math.round((100 * today.c) / today.n)}%` : ''}</span>
          </div>
          <div className="stat">
            <span className="num">{due}</span>
            <span className="lbl">cards due</span>
          </div>
        </div>
        <p className={`cat-says hero-say cs-${tip[0]}`}>
          <b>{CAT_NAME[tip[0]]}</b> {tip[1]}
        </p>
        <div className="hero-actions">
          <button className="btn primary big" onClick={rapidMix}>⚡ Rapid-fire mix</button>
          <button className="btn big" onClick={review} disabled={!mistakes}>
            ♻ Review mistakes{mistakes ? ` (${mistakes})` : ''}
          </button>
        </div>
      </section>

      <section className="card focus">
        <div className="focus-txt">
          <span className="ex-tag">Today’s focus</span>
          {plan && <p className="focus-plan">{plan}</p>}
          <p className="fine">
            Weakest so far: <b>{SECTION_INFO[focus.s].jp}</b> {SECTION_INFO[focus.s].en}
            {focus.acc.seen ? ` · ${Math.round(focus.acc.pct * 100)}% correct` : ' · not started'}
          </p>
        </div>
        <button className="btn primary" onClick={drillFocus}>Drill {SECTION_INFO[focus.s].en} · 15</button>
      </section>

      <h2 className="h-section">Test sections</h2>
      <div className="grid">
        {SECTIONS.map((s) => {
          const pool = questionsFor(data.level, s)
          const acc = accuracy(pool, data)
          const m = mastered(pool, data)
          const info = SECTION_INFO[s]
          return (
            <button key={s} className={`card sec sec-${s}`} onClick={() => go({ v: 'setup', section: s })}>
              <span className="sec-icon" aria-hidden>{info.icon}</span>
              <span className="sec-name">
                <b>{info.jp}</b> <span>{info.en}</span>
              </span>
              <span className="sec-blurb">{info.blurb}</span>
              <span className="meter" aria-label={`${m} of ${pool.length} mastered`}>
                <i style={{ width: `${pool.length ? (100 * m) / pool.length : 0}%` }} />
              </span>
              <span className="sec-foot">
                <span>{m}/{pool.length} mastered</span>
                <span>{acc.seen ? `${Math.round(acc.pct * 100)}% correct` : 'not started'}</span>
              </span>
            </button>
          )
        })}
        <button className="card sec sec-speed" onClick={() => go({ v: 'speed' })}>
          <span className="sec-icon" aria-hidden>速</span>
          <span className="sec-name">
            <b>速読</b> <span>Reading speed</span>
          </span>
          <span className="sec-blurb">Timed reads in characters per minute, a pacer that pushes you forward, and lightning word flashes. Beat the clock on paper 2.</span>
          <span className="sec-foot">
            {(() => {
              const r = (data.speed ?? []).filter((s) => s.cpm)
              const last = r.at(-1)
              return (
                <>
                  <span>{last ? `last ${last.cpm} chars/min` : 'not started'}</span>
                  <span>{r.length ? `${r.length} reads` : ''}</span>
                </>
              )
            })()}
          </span>
        </button>
        <button className="card sec sec-kana" onClick={() => go({ v: 'kana' })}>
          <span className="sec-icon" aria-hidden>か</span>
          <span className="sec-name">
            <b>かな</b> <span>Hiragana &amp; katakana</span>
          </span>
          <span className="sec-blurb">The full chart with audio, lookalike-trap quizzes in four directions, and hiragana-only speed reading.</span>
          <span className="sec-foot">
            <span>{(() => { try { const b = JSON.parse(localStorage.getItem('ciel.kana') ?? '{}'); return b.cpm ? `best ${b.cpm} chars/min` : 'not started' } catch { return '' } })()}</span>
          </span>
        </button>
        <button className="card sec sec-mock" onClick={() => go({ v: 'mock' })}>
          <span className="sec-icon" aria-hidden>試</span>
          <span className="sec-name">
            <b>模擬試験</b> <span>Mock exam</span>
          </span>
          <span className="sec-blurb">Real question counts and real time limits per paper. No hints until you finish — then a scaled-score estimate vs. the pass line.</span>
          <span className="sec-foot">
            <span>{data.mocks.length} taken</span>
            <span>
              {data.mocks.length ? `last: ${Math.round((100 * data.mocks[data.mocks.length - 1].correct) / data.mocks[data.mocks.length - 1].total)}%` : ''}
            </span>
          </span>
        </button>
      </div>

      <nav className="bottom-nav">
        <button className="btn" onClick={() => go({ v: 'ktype', key: Date.now() })}>⌨ Kanji review (type it)</button>
        <button className="btn" onClick={() => go({ v: 'flash' })}>🃏 Kanji flashcards</button>
        <button className="btn" onClick={() => go({ v: 'words' })}>📖 Word list &amp; pitch</button>
        <button className="btn snow-btn" onClick={() => go({ v: 'snow' })}>🏂 Ski &amp; snowboard</button>
        <button className="btn" onClick={() => go({ v: 'stats' })}>📊 Stats</button>
        <button className="btn" onClick={() => go({ v: 'guide' })}>📜 Test-day guide</button>
        <button className="btn" onClick={onLogout}>🚪 Log out</button>
      </nav>
      <p className="fine center fetch-tip">🧢 Shuna-chan loves fetch — tap the bottle cap (bottom-left), or drag &amp; fling it.</p>
      <Fetch sound={data.sound} />
    </main>
  )
}
