import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { KIND_INFO } from '../data/format'
import type { Line, Question } from '../data/types'
import { CAT_NAME, catLine, chime, spawnCat, victoryRun, type CatName } from '../lib/cats'
import { speakLines, stopSpeech } from '../lib/speech'
import type { Answer, QuizCfg, QuizResult } from '../types'
import { Cat } from '../components/Cat'
import { Explain } from '../components/Explain'
import { LookupText } from '../components/LookupText'
import { useFurigana } from '../lib/furigana'
import { Rich } from '../components/Rich'

export function Quiz({
  cfg,
  sound,
  rate,
  onAnswer,
  onFinish,
  onQuit,
}: {
  cfg: QuizCfg
  sound: boolean
  rate: number
  onAnswer: (id: string, correct: boolean, ms: number, hard: boolean) => void
  onFinish: (r: QuizResult) => void
  onQuit: () => void
}) {
  const mock = cfg.mode === 'mock'
  const [furi, toggleFuri] = useFurigana()
  const [queue, setQueue] = useState<Question[]>(cfg.questions)
  const [idx, setIdx] = useState(0)
  /** practice-mode picks for the questions on screen (one, or every question on a passage) */
  const [picks, setPicks] = useState<Record<string, number>>({})
  const [lastId, setLastId] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [mockPicks, setMockPicks] = useState<(number | null)[]>(() => cfg.questions.map(() => null))
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)
  const [mood, setMood] = useState<'idle' | 'happy' | 'sad'>('idle')
  const [bubble, setBubble] = useState<string | undefined>()
  const [catSays, setCatSays] = useState('')
  const [showScript, setShowScript] = useState(false)
  const [speaking, setSpeaking] = useState(-1)
  const [played, setPlayed] = useState<Set<string>>(new Set())
  const [now, setNow] = useState(() => Date.now())
  const requeued = useRef(new Set<string>())
  const qStart = useRef(Date.now())
  const lastAt = useRef(Date.now())
  const paperEnd = useRef(cfg.paper && cfg.level ? Date.now() + cfg.paper.minutes[cfg.level] * 60_000 : 0)
  const answersRef = useRef<Answer[]>([])
  const feedbackRef = useRef<HTMLDivElement>(null)

  const q = queue[idx]
  // a reading passage's questions share one page and one pooled clock (practice mode);
  // the mock exam keeps one question per screen under its whole-paper timer
  const run = useMemo(() => {
    if (!q) return []
    if (mock || !q.group || !q.passage || q.audio) return [q]
    let end = idx + 1
    while (end < queue.length && queue[end].group === q.group) end++
    return queue.slice(idx, end)
  }, [q, mock, idx, queue])
  const grouped = run.length > 1
  const allAnswered = run.length > 0 && run.every((qq) => picks[qq.id] !== undefined)
  const quizCat: CatName = idx % 2 ? 'beni' : 'shuna'
  const done = idx >= queue.length
  const listening = q?.section === 'listening'

  // ticking clock for timers
  const timed = mock || cfg.perQ != null
  useEffect(() => {
    if (!timed) return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [timed])

  const audioFor = useCallback(
    (qq: Question): Line[] => {
      const base = qq.audio ?? []
      if (!qq.spokenChoices) return base
      return [...base, ...qq.choices.map((c, i) => ({ s: 'N' as const, t: `${i + 1}、${c}` }))]
    },
    [],
  )

  const play = useCallback(() => {
    if (!q?.audio) return
    if (mock && played.has(q.id)) return
    setPlayed((p) => new Set(p).add(q.id))
    speakLines(audioFor(q), rate, setSpeaking).then(() => setSpeaking(-1))
  }, [q, mock, played, rate, audioFor])

  // new question: reset clock, autoplay audio
  useEffect(() => {
    qStart.current = Date.now()
    lastAt.current = Date.now()
    setShowScript(false)
    setSpeaking(-1)
    if (q?.audio && !(mock && played.has(q.id))) {
      const t = setTimeout(play, 350)
      return () => clearTimeout(t)
    }
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, q?.id])

  useEffect(() => () => stopSpeech(), [])

  // on phones, bring the explanation + Next button into view after answering
  useEffect(() => {
    if (lastId) feedbackRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [lastId, allAnswered])

  const finish = useCallback(
    (ans: Answer[]) => {
      stopSpeech()
      onFinish({ cfg, answers: ans, bestStreak: best })
    },
    [cfg, best, onFinish],
  )

  const next = useCallback(() => {
    setPicks({})
    setLastId(null)
    setMood('idle')
    setBubble(undefined)
    stopSpeech()
    const step = Math.max(1, run.length)
    if (idx + step >= queue.length) finish(answersRef.current)
    else {
      qStart.current = Date.now()
      setIdx(idx + step)
    }
  }, [idx, run.length, queue.length, finish])

  const pickedRef = useRef<Record<string, number>>({})
  pickedRef.current = picks

  const chooseFor = useCallback(
    (q: Question, i: number) => {
      if (pickedRef.current[q.id] !== undefined) return
      const t = Date.now()
      const ms = t - lastAt.current
      lastAt.current = t
      const correct = i === q.answer
      const hard = correct && cfg.perQ != null && ms > cfg.perQ * 750
      pickedRef.current = { ...pickedRef.current, [q.id]: i }
      setPicks((p) => ({ ...p, [q.id]: i }))
      setLastId(q.id)
      onAnswer(q.id, correct, ms, hard)
      const ans = [...answersRef.current, { q, chosen: i, correct, ms }]
      answersRef.current = ans
      setAnswers(ans)
      chime(sound, correct)
      if (correct) {
        const s = streak + 1
        setStreak(s)
        setBest((b) => Math.max(b, s))
        setMood('happy')
        setCatSays(catLine('correct', quizCat))
        if (s % 10 === 0) {
          victoryRun(1)
          setBubble(`${s}れんぞく！`)
        } else if (s % 5 === 0) {
          spawnCat(s % 10 === 5 ? 'shuna' : 'beni', `${s} combo!`, { dur: 2200, hop: true, scale: 5 })
          setBubble('すごい！')
        } else setBubble(['にゃ！', 'せいかい！', 'いいね！', '♪'][(Math.random() * 4) | 0])
      } else {
        setStreak(0)
        setMood('sad')
        setBubble(i === -1 ? 'じかん！' : 'mrrp…')
        setCatSays(catLine(i === -1 ? 'timeout' : 'wrong', quizCat))
        setShowScript(true)
        // Anki-style: see it again a few cards later (once per session)
        if (!requeued.current.has(q.id) && !q.group) {
          requeued.current.add(q.id)
          setQueue((qq) => {
            const at = Math.min(qq.length, idx + 4)
            return [...qq.slice(0, at), q, ...qq.slice(at)]
          })
        }
      }
    },
    [cfg.perQ, sound, streak, idx, onAnswer, quizCat],
  )

  /** a number key or click: on a passage page it answers the first open question */
  const choose = useCallback(
    (i: number, target?: Question) => {
      if (!q) return
      if (mock) {
        setMockPicks((p) => p.map((v, j) => (j === idx ? i : v)))
        return
      }
      const tq = target ?? run.find((qq) => pickedRef.current[qq.id] === undefined)
      if (tq) chooseFor(tq, i)
    },
    [q, mock, idx, run, chooseFor],
  )

  // timeout: per question, or pooled across a passage's questions
  const perQms = cfg.perQ != null ? cfg.perQ * 1000 : 0
  const limitMs = perQms * Math.max(1, run.length)
  const elapsed = now - qStart.current
  useEffect(() => {
    if (mock || !perQms || allAnswered || !q || listening && speaking >= 0) return
    if (Date.now() - qStart.current >= limitMs) for (const qq of run) if (pickedRef.current[qq.id] === undefined) chooseFor(qq, -1)
  }, [elapsed, perQms, limitMs, allAnswered, q, run, chooseFor, mock, listening, speaking])

  const submitMock = useCallback(() => {
    const ans: Answer[] = cfg.questions.map((qq, i) => {
      const c = mockPicks[i]
      const correct = c === qq.answer
      onAnswer(qq.id, correct, 0, false)
      return { q: qq, chosen: c ?? -1, correct, ms: 0 }
    })
    finish(ans)
  }, [cfg.questions, mockPicks, onAnswer, finish])

  // whole-paper timer (mock)
  const paperLeft = paperEnd.current ? paperEnd.current - now : 0
  useEffect(() => {
    if (mock && paperEnd.current && paperLeft <= 0) submitMock()
  }, [mock, paperLeft, submitMock])

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= (q?.choices.length ?? 0)) {
        e.preventDefault()
        choose(n - 1)
      } else if ((e.key === 'Enter' || e.key === ' ') && (allAnswered || mock)) {
        e.preventDefault()
        if (mock) {
          if (idx + 1 < queue.length) setIdx(idx + 1)
        } else next()
      } else if (e.key.toLowerCase() === 'p') play()
      else if (mock && e.key === 'ArrowLeft' && idx > 0) setIdx(idx - 1)
      else if (mock && e.key === 'ArrowRight' && idx + 1 < queue.length) setIdx(idx + 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [q, choose, allAnswered, mock, next, play, idx, queue.length])

  const kindInfo = q ? KIND_INFO[q.kind] : null
  const pct = limitMs ? Math.max(0, 1 - elapsed / limitMs) : 1
  const mm = (ms: number) => {
    const s = Math.max(0, Math.ceil(ms / 1000))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }
  const answeredMock = useMemo(() => mockPicks.filter((p) => p !== null).length, [mockPicks])

  if (done || !q) return null
  const focusId = lastId ?? run[0].id

  /** one question card; on a passage page there is one per question */
  const card = (qq: Question, k: number) => {
    const pick = mock ? mockPicks[idx] : picks[qq.id]
    const shown = !mock && pick !== undefined && pick !== null
    const hidden = qq.spokenChoices && !shown
    const look = !mock && (shown || qq.section === 'grammar' || qq.section === 'reading' || qq.section === 'listening')
    const focus = qq.id === focusId
    return (
      <section key={qq.id} className={`card qcard ${focus && mood === 'sad' ? 'shake' : ''} ${focus && mood === 'happy' ? 'glow' : ''}`}>
        {focus && (
          <div className="qcat">
            <Cat type={quizCat} scale={4} mood={mood} bubble={bubble} />
          </div>
        )}
        {grouped && (
          <p className="qnum">
            問{k + 1}
            <small>
              {' '}
              of {run.length}
            </small>
          </p>
        )}

        {qq.audio && (
          <div className="audio">
            <button className="btn play" onClick={play} disabled={mock && played.has(qq.id)}>
              {speaking >= 0 ? '🔊 playing…' : mock && played.has(qq.id) ? 'played (once, like the test)' : '▶ play audio (P)'}
            </button>
            {!mock && !shown && !showScript && (
              <button className="link" onClick={() => setShowScript(true)}>show script</button>
            )}
          </div>
        )}

        {qq.display && qq.section === 'kanji' && <div className="display" data-nolookup={!shown || undefined}>{qq.display}</div>}

        <p className={`prompt ${qq.section === 'kanji' ? 'small' : ''} ${qq.kind === 'kanji-reading' || qq.kind === 'orthography' ? 'jumbo' : ''}`}>
          <LookupText text={qq.prompt} off={!look} />
        </p>

        {qq.audio && (showScript || shown) && !mock && (
          <ol className="script">
            {audioFor(qq).map((l, i) => (
              <li key={i} className={`sp-${l.s} ${speaking === i ? 'now' : ''}`}>
                <b>{l.s === 'M' ? '男' : l.s === 'F' ? '女' : '　'}</b> <LookupText text={l.t} />
              </li>
            ))}
          </ol>
        )}

        <div className={`choices n${qq.choices.length} ${qq.choices.some((c) => c.length > 14) ? 'long' : ''} ${!hidden && qq.choices.length === 4 && qq.choices.every((c) => c.length <= 6) ? 'short' : ''}`} data-nolookup={!shown || undefined}>
          {qq.choices.map((c, i) => {
            const picked = pick === i
            const state = shown ? (i === qq.answer ? 'right' : picked ? 'wrong' : 'dim') : picked ? 'picked' : ''
            return (
              <button key={i} className={`choice ${state}`} onClick={() => choose(i, mock ? undefined : qq)} disabled={shown}>
                <span className="num">{i + 1}</span>
                <span className="txt">{hidden ? '（音声）' : c}</span>
              </button>
            )
          })}
        </div>

        {shown && (
          <div className={`feedback ${pick === qq.answer ? 'ok' : 'ng'}`} ref={qq.id === lastId ? feedbackRef : undefined}>
            <p className="verdict">{pick === qq.answer ? 'せいかい！ Correct' : pick === -1 ? '時間切れ — Time’s up' : 'ざんねん — Not quite'}</p>
            {catSays && qq.id === lastId && (
              <p className={`cat-says cs-${quizCat}`}>
                <b>{CAT_NAME[quizCat]}</b> {catSays}
              </p>
            )}
            <Explain q={qq} chosen={pick} />
            {!grouped && (
              <button className="btn primary" onClick={next} autoFocus>
                Next ↵
              </button>
            )}
          </div>
        )}

        {mock && (
          <div className="mock-nav">
            <button className="btn" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>← prev</button>
            {idx + 1 < queue.length ? (
              <button className="btn primary" onClick={() => setIdx(idx + 1)}>next →</button>
            ) : (
              <button className="btn primary" onClick={submitMock}>Submit paper ✓</button>
            )}
          </div>
        )}
      </section>
    )
  }

  const left = limitMs - elapsed

  return (
    <main className={`quiz sec-${q.section}`}>
      <header className="quiz-top">
        <button
          className="back"
          onClick={() => {
            if (mock) {
              if (window.confirm(`Submit this paper now? ${queue.length - answeredMock} unanswered.`)) submitMock()
            } else if (answers.length) finish(answersRef.current)
            else onQuit()
          }}
        >
          {mock ? 'Submit ✓' : answers.length ? 'End ✕' : '← back'}
        </button>
        <div className="quiz-title">
          <span className="kind-jp">{kindInfo?.jp}</span>
          <span className="kind-en">{kindInfo?.en}</span>
        </div>
        <div className="quiz-count">
          {mock ? (
            <>
              <span className={`clock ${paperLeft < 120_000 ? 'low' : ''}`}>⏳ {mm(paperLeft)}</span>
              <span>{answeredMock}/{queue.length}</span>
            </>
          ) : (
            <>
              {grouped && perQms > 0 && !allAnswered && <span className={`clock ${pct < 0.25 ? 'low' : ''}`}>⏳ {mm(left)}</span>}
              <span className="streak" title="streak">🔥{streak}</span>
              <span>
                {grouped ? `${idx + 1}–${idx + run.length}` : Math.min(idx + 1, queue.length)}/{queue.length}
              </span>
            </>
          )}
        </div>
      </header>
      <div className="progress" aria-hidden>
        <i style={{ width: `${(100 * idx) / queue.length}%` }} />
      </div>
      {perQms > 0 && !mock && (
        <div className={`timer ${pct < 0.25 ? 'low' : ''}`} aria-hidden>
          <i style={{ width: `${(allAnswered ? 0 : pct) * 100}%` }} />
        </div>
      )}

      <div className="quiz-body" data-nolookup={mock || undefined}>
        {q.passage && (
          <article className="card passage">
            <div className="passage-head">
              {q.passageTitle && <h3>{q.passageTitle}</h3>}
              {!mock && (
                <button className={`furi-btn ${furi ? 'on' : ''}`} onClick={toggleFuri} title="Show furigana on every word" aria-pressed={furi}>
                  ふりがな
                </button>
              )}
            </div>
            {mock ? (
              <Rich text={q.passage} className="passage-text" />
            ) : (
              <LookupText text={q.passage} className="passage-text" furigana={furi} />
            )}
            {!mock && <p className="lookup-hint">Hover any word for its reading, meaning and examples · tap it on a phone</p>}
            {grouped && perQms > 0 && (
              <p className="pool-hint">
                {run.length} questions on this passage · {mm(limitMs)} for all of them together
              </p>
            )}
          </article>
        )}

        {run.map(card)}

        {grouped && allAnswered && (
          <div className="group-next">
            <button className="btn primary" onClick={next} autoFocus>
              Next ↵
            </button>
          </div>
        )}

        {mock && (
          <div className="mock-dots" aria-label="question map">
            {queue.map((_, i) => (
              <button key={i} className={`dot ${mockPicks[i] !== null ? 'done' : ''} ${i === idx ? 'cur' : ''}`} onClick={() => setIdx(i)} aria-label={`question ${i + 1}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
