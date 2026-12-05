import { useEffect, useMemo, useRef, useState } from 'react'
import { KANA_ROWS, KANA_WORDS, LOOKALIKE, type Kana } from '../data/kana'
import { readingOf, tokenize } from '../lib/dict'
import { allQuestions } from '../lib/gen'
import { speakLines } from '../lib/speech'
import type { View } from '../types'
import { Cat } from './Cat'

// かなどうじょう: hiragana / katakana chart, quizzes in four directions, and a
// hiragana-only speed-reading drill (characters per minute with a meaning check).

type Script = 'hira' | 'kata' | 'mix'
type Mode = 'read' | 'write' | 'type' | 'words'
type Tab = 'chart' | 'quiz' | 'speed'

interface Best {
  quiz?: Record<string, number>
  cpm?: number
}
const loadBest = (): Best => {
  try {
    return JSON.parse(localStorage.getItem('ciel.kana') ?? '{}')
  } catch {
    return {}
  }
}
const saveBest = (b: Best) => localStorage.setItem('ciel.kana', JSON.stringify(b))

const say = (t: string) => void speakLines([{ s: 'N', t }], 0.85)

function shuffle<T>(a: T[]): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Accept the common romaji spellings (si/shi, tu/tsu, nn…). */
function normRomaji(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/^si/, 'shi').replace(/^ti$/, 'chi').replace(/^tu$/, 'tsu').replace(/^hu$/, 'fu').replace(/^zi$|^di$/, 'ji').replace(/^du$/, 'zu')
    .replace(/^nn$/, 'n').replace(/^sy/, 'sh').replace(/^zy|^jy/, 'j').replace(/^ty|^cy/, 'ch')
}

export function KanaDojo({ go }: { go: (v: View) => void }) {
  const [tab, setTab] = useState<Tab>('chart')
  const [script, setScript] = useState<Script>(() => (localStorage.getItem('ciel.kana.script') as Script) || 'hira')
  const [rows, setRows] = useState<string[]>(() => KANA_ROWS.filter((r) => r.set === 'basic').map((r) => r.id))
  const [mode, setMode] = useState<Mode>('read')
  const [round, setRound] = useState(0)
  useEffect(() => localStorage.setItem('ciel.kana.script', script), [script])

  const pool = useMemo(() => KANA_ROWS.filter((r) => rows.includes(r.id)).flatMap((r) => r.kana), [rows])

  return (
    <main className="setup kana-dojo">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <header className="card setup-head sec-kana">
        <span className="sec-icon big" aria-hidden>か</span>
        <div>
          <h1>
            かなどうじょう <small>Hiragana &amp; katakana</small>
          </h1>
          <p>Learn the chart, drill it until it’s instant, then read hiragana-only sentences against the clock.</p>
        </div>
      </header>

      <div className="seg kana-tabs" role="tablist">
        {(['chart', 'quiz', 'speed'] as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t === 'chart' ? 'Chart' : t === 'quiz' ? 'Quiz' : 'Hiragana speed read'}
          </button>
        ))}
      </div>

      {tab !== 'speed' && (
        <div className="seg" role="radiogroup" aria-label="script">
          {(['hira', 'kata', 'mix'] as Script[]).map((s) => (
            <button key={s} role="radio" aria-selected={script === s} onClick={() => setScript(s)}>
              {s === 'hira' ? 'ひらがな' : s === 'kata' ? 'カタカナ' : 'both'}
            </button>
          ))}
        </div>
      )}

      {tab === 'chart' && <Chart script={script} />}
      {tab === 'quiz' && (
        <>
          <section className="card kana-set">
            <h3>Rows</h3>
            <div className="kana-rows">
              {KANA_ROWS.map((r) => (
                <button
                  key={r.id}
                  className={`kana-row-btn ${rows.includes(r.id) ? 'on' : ''}`}
                  aria-pressed={rows.includes(r.id)}
                  onClick={() => setRows((rs) => (rs.includes(r.id) ? (rs.length > 1 ? rs.filter((x) => x !== r.id) : rs) : [...rs, r.id]))}
                >
                  {script === 'kata' ? r.kana[0][1] : r.label}
                </button>
              ))}
            </div>
            <div className="kana-quick">
              {(['basic', 'dakuten', 'combo'] as const).map((set) => (
                <button key={set} className="btn small" onClick={() => setRows(KANA_ROWS.filter((r) => r.set === set || (set !== 'basic' && r.set === 'basic')).map((r) => r.id))}>
                  {set === 'basic' ? 'Basic 46' : set === 'dakuten' ? '+ ゛゜' : '+ ゛゜ + きゃ'}
                </button>
              ))}
              <button className="btn small" onClick={() => setRows(KANA_ROWS.map((r) => r.id))}>All</button>
            </div>
            <h3>Mode</h3>
            <div className="seg">
              {(
                [
                  ['read', 'かな → romaji'],
                  ['write', 'romaji → かな'],
                  ['type', 'Type it'],
                  ['words', 'Word meanings'],
                ] as [Mode, string][]
              ).map(([m, l]) => (
                <button key={m} aria-selected={mode === m} onClick={() => setMode(m)}>{l}</button>
              ))}
            </div>
          </section>
          <KanaQuiz key={`${script}-${mode}-${rows.join()}-${round}`} pool={pool} script={script} mode={mode} again={() => setRound((n) => n + 1)} />
        </>
      )}
      {tab === 'speed' && <HiraganaSpeed />}
    </main>
  )
}

function Chart({ script }: { script: Script }) {
  return (
    <section className="card kana-chart">
      <p className="fine">Tap a character to hear it.</p>
      {(['basic', 'dakuten', 'combo'] as const).map((set) => (
        <div key={set} className={`kc-grid kc-${set}`}>
          {KANA_ROWS.filter((r) => r.set === set).map((r) => (
            <div key={r.id} className="kc-row">
              {r.kana.map((k) => (
                <button key={k[2] + k[0]} className="kc-cell" onClick={() => say(k[0])}>
                  <span className="kc-k">{script === 'kata' ? k[1] : k[0]}</span>
                  {script === 'mix' && <span className="kc-k2">{k[1]}</span>}
                  <span className="kc-r">{k[2]}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}

interface QItem {
  prompt: string
  choices: string[]
  answer: number
  /** romaji / meaning to type or say */
  key: string
  speak: string
}

function buildRound(pool: Kana[], script: Script, mode: Mode, n = 20): QItem[] {
  const pick = (k: Kana) => (script === 'kata' ? k[1] : script === 'hira' ? k[0] : Math.random() < 0.5 ? k[0] : k[1])
  if (mode === 'words') {
    const words = KANA_WORDS.filter(([w]) => (script === 'kata' ? /[ァ-ヺ]/.test(w) : script === 'hira' ? !/[ァ-ヺ]/.test(w) : true))
    return shuffle(words)
      .slice(0, n)
      .map(([w, m]) => {
        const wrong = shuffle(words.filter((x) => x[1] !== m)).slice(0, 3).map((x) => x[1])
        const choices = shuffle([m, ...wrong])
        return { prompt: w, choices, answer: choices.indexOf(m), key: m, speak: w }
      })
  }
  const items = shuffle(pool)
  while (items.length < n) items.push(...shuffle(pool))
  return items.slice(0, n).map((k) => {
    const shown = pick(k)
    const isKata = shown === k[1]
    const asKana = (x: Kana) => (isKata ? x[1] : x[0])
    // wrong answers: lookalikes first, then same row, then anything in the pool
    const look = LOOKALIKE.find((g) => g.includes(shown))?.filter((c) => c !== shown) ?? []
    const lookK = look.map((c) => pool.find((x) => x[0] === c || x[1] === c)).filter((x): x is Kana => !!x)
    const others = shuffle(pool.filter((x) => x !== k))
    const distract: Kana[] = []
    for (const x of [...lookK, ...others]) if (distract.length < 3 && !distract.includes(x) && x[2] !== k[2]) distract.push(x)
    if (mode === 'write') {
      const choices = shuffle([k, ...distract]).map(asKana)
      return { prompt: k[2], choices, answer: choices.indexOf(shown), key: shown, speak: k[0] }
    }
    const choices = shuffle([k, ...distract]).map((x) => x[2])
    return { prompt: shown, choices, answer: choices.indexOf(k[2]), key: k[2], speak: k[0] }
  })
}

function KanaQuiz({ pool, script, mode, again }: { pool: Kana[]; script: Script; mode: Mode; again: () => void }) {
  const qs = useMemo(() => buildRound(pool, script, mode), [pool, script, mode])
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<QItem[]>([])
  const [times, setTimes] = useState<number[]>([])
  const t0 = useRef(performance.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const q = qs[i]
  const done = i >= qs.length
  const bestKey = `${script}-${mode}`
  const [best] = useState(() => loadBest().quiz?.[bestKey])

  useEffect(() => {
    t0.current = performance.now()
    if (mode === 'type') inputRef.current?.focus()
  }, [i, mode])

  useEffect(() => {
    if (!done) return
    const b = loadBest()
    if (score > (b.quiz?.[bestKey] ?? -1)) saveBest({ ...b, quiz: { ...b.quiz, [bestKey]: score } })
  }, [done, score, bestKey])

  const finish = (ok: boolean, idx: number) => {
    setChosen(idx)
    setTimes((t) => [...t, performance.now() - t0.current])
    if (ok) setScore((s) => s + 1)
    else setMissed((m) => [...m, q])
    say(q.speak)
    if (ok) setTimeout(next, 550)
  }
  const next = () => {
    setChosen(null)
    setTyped('')
    setI((n) => n + 1)
  }
  const choose = (idx: number) => chosen === null && finish(idx === q.answer, idx)
  const submitTyped = () => {
    if (chosen !== null) return next()
    const ok = normRomaji(typed) === normRomaji(q.key)
    finish(ok, ok ? q.answer : -2)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode === 'type' || done) return
      const n = Number(e.key)
      if (n >= 1 && n <= 4 && chosen === null) choose(n - 1)
      else if (e.key === 'Enter' && chosen !== null) next()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (done) {
    const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0
    return (
      <section className="card speed-result">
        <Cat type={score >= 18 ? 'shuna' : 'beni'} scale={5} mood={score >= 18 ? 'happy' : 'idle'} bubble={score === qs.length ? 'かんぺき！' : score >= 15 ? 'いいね！' : 'もういっかい！'} />
        <p className="big-score">
          {score}
          <span>/{qs.length}</span>
        </p>
        <div className="res-stats">
          <span>
            average <b>{(avg / 1000).toFixed(1)} s</b> per answer
          </span>
          {best !== undefined && (
            <span>
              previous best <b>{best}</b>
            </span>
          )}
        </div>
        {missed.length > 0 && (
          <div className="kana-missed">
            <h3>Missed</h3>
            {missed.map((m, k) => (
              <span key={k} className="km">
                <b>{mode === 'write' ? m.key : m.prompt}</b> {mode === 'write' ? m.prompt : m.key}
              </span>
            ))}
          </div>
        )}
        <button className="btn primary big" onClick={again}>Again ↻</button>
      </section>
    )
  }

  const right = chosen !== null && chosen === q.answer
  return (
    <section className="card kana-q">
      <div className="kq-top">
        <span>
          {i + 1}/{qs.length}
        </span>
        <span>✓ {score}</span>
      </div>
      <div className={`kq-prompt ${mode === 'write' ? 'romaji' : ''} ${chosen !== null ? (right ? 'ok' : 'ng') : ''}`}>{q.prompt}</div>
      {mode === 'type' ? (
        <form
          className="kq-type"
          onSubmit={(e) => {
            e.preventDefault()
            submitTyped()
          }}
        >
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="romaji…"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            readOnly={chosen !== null}
            aria-label="type the romaji"
          />
          <button className="btn primary">{chosen === null ? 'Check' : 'Next ↵'}</button>
          {chosen !== null && <p className={right ? 'ok' : 'ng'}>{right ? 'せいかい！' : `→ ${q.key}`}</p>}
        </form>
      ) : (
        <div className={`choices ${mode === 'words' ? 'long' : ''}`} data-nolookup={chosen === null || undefined}>
          {q.choices.map((c, k) => {
            const state = chosen === null ? '' : k === q.answer ? 'right' : k === chosen ? 'wrong' : 'dim'
            return (
              <button key={k} className={`choice ${state} ${mode === 'write' ? 'kana-choice' : ''}`} onClick={() => choose(k)} disabled={chosen !== null}>
                <span className="num">{k + 1}</span>
                <span className="txt">{c}</span>
              </button>
            )
          })}
        </div>
      )}
      {chosen !== null && !right && mode !== 'type' && (
        <button className="btn primary" onClick={next} autoFocus>Next ↵</button>
      )}
    </section>
  )
}

// ---------------- hiragana-only speed reading ----------------

interface Sent {
  kana: string
  en: string
}
let SENTS: Sent[] | null = null
function hiraganaSentences(): Sent[] {
  if (SENTS) return SENTS
  const out: Sent[] = []
  const seen = new Set<string>()
  for (const q of allQuestions()) {
    if (q.kind !== 'grammar-form' || !q.en) continue
    const filled = q.prompt.split('（　）').join(q.choices[q.answer]).replace(/\n?[AB]「/g, '　').replace(/[「」]/g, '').trim()
    const segs = tokenize(filled)
    const r = readingOf(segs)
    if (!r || /[ァ-ヺ一-龯]/.test(r) || r.length > 40 || seen.has(r)) continue
    seen.add(r)
    out.push({ kana: r, en: q.en })
  }
  return (SENTS = out)
}

function HiraganaSpeed() {
  const [spaced, setSpaced] = useState(true)
  // N5-style sentences have spaces between phrases; the no-space ones are harder (and closer to N4)
  const all = useMemo(() => hiraganaSentences().filter((x) => x.kana.includes('　') === spaced), [spaced])
  const [round, setRound] = useState(0)
  const set = useMemo(() => shuffle(all).slice(0, 10), [all, round])
  const [i, setI] = useState(-1)
  const [phase, setPhase] = useState<'read' | 'check'>('read')
  const [chosen, setChosen] = useState<number | null>(null)
  const [log, setLog] = useState<{ chars: number; ms: number; ok: boolean }[]>([])
  const t0 = useRef(0)
  const s = set[i]
  const choices = useMemo(() => (s ? shuffle([s.en, ...shuffle(all.filter((x) => x !== s)).slice(0, 2).map((x) => x.en)]) : []), [s, all])
  const [best, setBest] = useState(() => loadBest().cpm ?? 0)

  const start = () => {
    setLog([])
    setI(0)
    setPhase('read')
    t0.current = performance.now()
  }
  const doneReading = () => {
    setLog((l) => [...l, { chars: s.kana.replace(/[　\s、。？！]/g, '').length, ms: performance.now() - t0.current, ok: false }])
    setPhase('check')
  }
  const choose = (k: number) => {
    if (chosen !== null) return
    setChosen(k)
    const ok = choices[k] === s.en
    setLog((l) => l.map((x, j) => (j === l.length - 1 ? { ...x, ok } : x)))
  }
  const next = () => {
    setChosen(null)
    setPhase('read')
    setI((n) => n + 1)
    t0.current = performance.now()
  }

  const finished = i >= set.length
  const okLog = log.filter((x) => x.ok)
  const cpm = okLog.length ? Math.round(okLog.reduce((a, x) => a + x.chars, 0) / (okLog.reduce((a, x) => a + x.ms, 0) / 60000)) : 0
  useEffect(() => {
    if (finished && cpm > best && okLog.length >= 7) {
      saveBest({ ...loadBest(), cpm })
      setBest(cpm)
    }
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  if (i < 0)
    return (
      <section className="card speed-ready">
        <Cat type="shuna" scale={5} bubble="ひらがな　だけ！" />
        <h2>Hiragana speed read</h2>
        <p>
          Ten sentences written <b>only in hiragana</b>, with N5-test spacing. Read each one silently, tap <b>Read ✓</b> the moment you understand it, then pick
          what it means. Your speed counts only the sentences you understood.
        </p>
        <div className="seg" role="radiogroup" aria-label="spacing">
          <button role="radio" aria-selected={spaced} onClick={() => setSpaced(true)}>N5 spacing　わたしは　…</button>
          <button role="radio" aria-selected={!spaced} onClick={() => setSpaced(false)}>No spaces (harder)</button>
        </div>
        {best > 0 && <p className="fine">best so far: {best} chars/min</p>}
        <button className="btn primary big" onClick={start}>Start · 10 sentences</button>
      </section>
    )

  if (finished)
    return (
      <section className="card speed-result">
        <Cat type={cpm >= 150 ? 'shuna' : 'beni'} scale={6} mood="happy" bubble={cpm >= best ? 'はやい！' : 'いいね！'} />
        <p className="big-score">
          {cpm}
          <span> chars/min</span>
        </p>
        <div className="res-stats">
          <span>
            <b>
              {okLog.length}/{set.length}
            </b>{' '}
            understood
          </span>
          <span>
            best <b>{best}</b>
          </span>
        </div>
        <p className="fine">Native-speed hiragana reading is around 300+ chars/min; 150 is a solid N5 pace.</p>
        <button
          className="btn primary big"
          onClick={() => {
            setRound((r) => r + 1)
            setI(-1)
          }}
        >
          Again ↻
        </button>
      </section>
    )

  return (
    <section className="card kana-q">
      <div className="kq-top">
        <span>
          {i + 1}/{set.length}
        </span>
        <span>{phase === 'read' ? 'reading…' : `${Math.round(log.at(-1)!.ms / 100) / 10} s`}</span>
      </div>
      <p className="hira-sent" data-nolookup={phase === 'read' || chosen === null || undefined}>{s.kana}</p>
      {phase === 'read' ? (
        <button className="btn primary big" onClick={doneReading} autoFocus>Read ✓</button>
      ) : (
        <>
          <div className="choices long">
            {choices.map((c, k) => {
              const state = chosen === null ? '' : c === s.en ? 'right' : k === chosen ? 'wrong' : 'dim'
              return (
                <button key={k} className={`choice ${state}`} onClick={() => choose(k)} disabled={chosen !== null}>
                  <span className="num">{k + 1}</span>
                  <span className="txt">{c}</span>
                </button>
              )
            })}
          </div>
          {chosen !== null && (
            <button className="btn primary" onClick={next} autoFocus>Next ↵</button>
          )}
        </>
      )}
    </section>
  )
}
