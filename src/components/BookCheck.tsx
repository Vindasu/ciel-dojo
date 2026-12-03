import { useEffect, useRef, useState } from 'react'
import { BOOK, BOOK_INTRO_TRACKS, type BookPaper, type BookPart } from '../data/bookKey'
import { questionsFor } from '../lib/gen'
import { pickSession, type UserData } from '../lib/progress'
import { readZipDeep } from '../lib/zip'
import type { QuizCfg, View } from '../types'

// ---------------------------------------------------------------------------
// 公式問題集 self-check: Ciel works a paper from her own copy of the practice book
// (timed, like the real test), taps her answers here, and gets graded per 問題 with
// a one-tap drill for each weak question type. The book's audio can be loaded from
// the zip on her device; it's kept in this browser (IndexedDB) and never uploaded.
// ---------------------------------------------------------------------------

type Answers = Record<string, number[]> // paper id → chosen numbers (0 = blank), in question order
const KEY = 'ciel.book'

const load = (): { a: Answers; checked: string[] } => {
  try {
    return { a: {}, checked: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { a: {}, checked: [] }
  }
}

// ---------- audio + PDFs kept on this device ----------
const DB = 'ciel-book'
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('files')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
async function putFiles(files: Record<string, Blob>) {
  const db = await idb()
  await new Promise<void>((res, rej) => {
    const tx = db.transaction('files', 'readwrite')
    const st = tx.objectStore('files')
    st.clear()
    for (const [k, b] of Object.entries(files)) st.put(b, k)
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
  })
}
async function getFiles(): Promise<Record<string, Blob>> {
  const db = await idb()
  return new Promise((res, rej) => {
    const out: Record<string, Blob> = {}
    const req = db.transaction('files').objectStore('files').openCursor()
    req.onsuccess = () => {
      const c = req.result
      if (!c) return res(out)
      out[String(c.key)] = c.value as Blob
      c.continue()
    }
    req.onerror = () => rej(req.error)
  })
}

const total = (p: BookPaper) => p.parts.reduce((a, x) => a + x.key.length, 0)
const offset = (p: BookPaper, part: BookPart) => {
  let o = 0
  for (const x of p.parts) {
    if (x === part) return o
    o += x.key.length
  }
  return o
}
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

export function BookCheck({ data, go, start }: { data: UserData; go: (v: View) => void; start: (c: QuizCfg) => void }) {
  const [state, setState] = useState(load)
  const [pid, setPid] = useState<BookPaper['id']>('v')
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState('')
  const [playing, setPlaying] = useState<number | null>(null)
  const [endAt, setEndAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const audio = useRef<HTMLAudioElement>(null)

  const paper = BOOK.find((p) => p.id === pid)!
  const ans = state.a[pid] ?? Array(total(paper)).fill(0)
  const checked = state.checked.includes(pid)

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])

  // load saved book files once
  useEffect(() => {
    let made: string[] = []
    getFiles()
      .then((f) => {
        const u = Object.fromEntries(Object.entries(f).map(([k, b]) => [k, URL.createObjectURL(b)]))
        made = Object.values(u)
        setUrls(u)
      })
      .catch(() => {})
    return () => made.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  // paper timer
  useEffect(() => {
    if (!endAt) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [endAt])
  const left = endAt ? Math.round((endAt - now) / 1000) : null

  const pick = (i: number, c: number) => {
    if (checked) return
    setState((s) => {
      const next = [...(s.a[pid] ?? Array(total(paper)).fill(0))]
      next[i] = next[i] === c ? 0 : c
      return { ...s, a: { ...s.a, [pid]: next } }
    })
  }
  const check = () => {
    setEndAt(null)
    setState((s) => ({ ...s, checked: [...new Set([...s.checked, pid])] }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const reset = () => {
    if (!confirm(`Clear your answers for ${paper.jp}?`)) return
    setState((s) => ({ a: { ...s.a, [pid]: [] }, checked: s.checked.filter((x) => x !== pid) }))
  }

  const onZip = async (f: File | undefined) => {
    if (!f) return
    setLoading('Opening the zip…')
    try {
      const entries = await readZipDeep(new Uint8Array(await f.arrayBuffer()))
      const files: Record<string, Blob> = {}
      for (const e of entries) {
        const base = e.name.split('/').pop() ?? e.name
        const t = base.match(/^(\d{2})-.*\.mp3$/i)
        const pdf = base.match(/^(N\d(?:V|G|R|L|answer|script|sheet))(?:-notes)?\.pdf$/i)
        if (t) files[`t${Number(t[1])}`] = new Blob([(await e.data()) as BlobPart], { type: 'audio/mpeg' })
        else if (pdf) files[pdf[1]] = new Blob([(await e.data()) as BlobPart], { type: 'application/pdf' })
      }
      if (!Object.keys(files).some((k) => k.startsWith('t'))) throw new Error('No listening tracks found in that zip.')
      setLoading('Saving on this device…')
      await putFiles(files)
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u))
      setUrls(Object.fromEntries(Object.entries(files).map(([k, b]) => [k, URL.createObjectURL(b)])))
      setLoading('')
    } catch (e) {
      setLoading(`Couldn’t read that file: ${(e as Error).message}`)
    }
  }

  const play = (track: number) => {
    const a = audio.current
    const u = urls[`t${track}`]
    if (!a || !u) return
    if (playing === track && !a.paused) {
      a.pause()
      setPlaying(null)
      return
    }
    a.src = u
    a.play().catch(() => {})
    setPlaying(track)
  }

  const drill = (part: BookPart) =>
    start({
      mode: 'drill',
      title: `${part.jp} · like the book`,
      section: part.section,
      questions: pickSession(questionsFor(data.level === 'N5' ? 'N5' : 'N4', part.section, [part.kind]), data, 15),
      perQ: null,
    })

  const hasAudio = Object.keys(urls).some((k) => k.startsWith('t'))
  const pdfs = (['N4V', 'N4G', 'N4R', 'N4L', 'N4script'] as const).filter((k) => urls[k])

  // results
  const rows = paper.parts.map((part) => {
    const o = offset(paper, part)
    const right = part.key.filter((k, i) => ans[o + i] === k).length
    return { part, right, n: part.key.length }
  })
  const score = rows.reduce((a, r) => a + r.right, 0)
  const weak = [...rows].filter((r) => r.right < r.n).sort((a, b) => a.right / a.n - b.right / b.n)

  return (
    <main className="setup book">
      <button className="back" onClick={() => go({ v: 'mock' })}>← mock exams</button>
      <header className="card setup-head sec-mock">
        <span className="sec-icon big" aria-hidden>本</span>
        <div>
          <h1>
            公式問題集 <small>practice book check</small>
          </h1>
          <p>
            Work a paper from the N4 practice book, timed like the real test, and tap your answers here as you go. Then <b>Check</b> to see your
            score for each 問題, and drill the types you missed in the same format.
          </p>
        </div>
      </header>

      <section className="card book-files">
        {hasAudio ? (
          <p>
            ✅ Book audio is saved on this device{pdfs.length ? ' (and the PDFs)' : ''}. Tap ▶ next to a listening question to play it.
          </p>
        ) : (
          <p>
            For listening, load the practice book <b>.zip</b> (or <b>N4-listening.zip</b>) from this device. It’s unpacked here and kept in this browser —
            nothing is uploaded.
          </p>
        )}
        <label className="btn small">
          {hasAudio ? 'Load again' : 'Choose the zip…'}
          <input type="file" accept=".zip,application/zip" hidden onChange={(e) => onZip(e.target.files?.[0])} />
        </label>
        {loading && <p className="fine">{loading}</p>}
        {pdfs.length > 0 && (
          <div className="book-pdfs">
            {pdfs.map((k) => (
              <a key={k} className="btn small" href={urls[k]} target="_blank" rel="noreferrer" download={`${k}.pdf`}>
                📄 {k}
              </a>
            ))}
          </div>
        )}
      </section>

      <div className="seg book-tabs" role="tablist">
        {BOOK.map((p) => (
          <button key={p.id} role="tab" aria-selected={p.id === pid} onClick={() => setPid(p.id)}>
            {p.jp}
            {state.checked.includes(p.id) && ' ✓'}
          </button>
        ))}
      </div>

      <section className="card book-paper">
        <div className="book-bar">
          <span>
            ⏳ {paper.minutes} min · {total(paper)} questions
          </span>
          {!checked &&
            (left === null ? (
              <button className="btn small" onClick={() => setEndAt(Date.now() + paper.minutes * 60_000)}>
                Start the clock
              </button>
            ) : (
              <span className={`book-clock ${left <= 300 ? 'low' : ''}`}>{left > 0 ? fmt(left) : 'Time!'}</span>
            ))}
        </div>

        {checked && (
          <div className="book-score">
            <div className="big-score">
              {score}
              <small>/{total(paper)}</small>
            </div>
            <p>
              {Math.round((score / total(paper)) * 100)}% —{' '}
              {score / total(paper) >= 0.7 ? 'solid! Keep it steady.' : score / total(paper) >= 0.5 ? 'close — drill the weak types below.' : 'drill the weak types below, then try again.'}
            </p>
            {weak.length > 0 && (
              <div className="book-weak">
                {weak.map((r) => (
                  <button key={r.part.m} className="btn small" onClick={() => drill(r.part)}>
                    Drill {r.part.jp} ({r.right}/{r.n})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {paper.parts.map((part) => {
          const o = offset(paper, part)
          const row = rows.find((r) => r.part === part)!
          return (
            <div key={part.m} className="book-part">
              <h3>
                もんだい{part.m} <span>{part.jp}</span> <small>{part.en}</small>
                {checked && (
                  <b className={row.right === row.n ? 'ok' : 'ng'}>
                    {row.right}/{row.n}
                  </b>
                )}
              </h3>
              {part.tracks && hasAudio && (
                <div className="book-intro">
                  {(BOOK_INTRO_TRACKS[part.m] ?? []).map((t, i, arr) => (
                    <button key={t} className={`btn small ${playing === t ? 'on' : ''}`} onClick={() => play(t)}>
                      {playing === t ? '⏸' : '▶'} {t === 1 ? 'listening intro' : i === arr.length - 1 ? 'れい (example)' : 'instructions'}
                    </button>
                  ))}
                </div>
              )}
              <ol className="book-qs">
                {part.key.map((k, i) => {
                  const chosen = ans[o + i] ?? 0
                  const t = part.tracks?.[i]
                  return (
                    <li key={i} className={checked ? (chosen === k ? 'right' : 'wrong') : ''}>
                      <span className="bq-no">{part.tracks ? `${i + 1}ばん` : part.from + i}</span>
                      {t && hasAudio && (
                        <button className={`bq-play ${playing === t ? 'on' : ''}`} onClick={() => play(t)} aria-label={`Play question ${i + 1}`}>
                          {playing === t ? '⏸' : '▶'}
                        </button>
                      )}
                      <span className="bq-ch">
                        {Array.from({ length: part.n }, (_, c) => c + 1).map((c) => (
                          <button
                            key={c}
                            className={`${chosen === c ? 'picked' : ''} ${checked && c === k ? 'key' : ''}`}
                            aria-pressed={chosen === c}
                            onClick={() => pick(o + i, c)}
                            disabled={checked}
                          >
                            {c}
                          </button>
                        ))}
                      </span>
                    </li>
                  )
                })}
              </ol>
              {checked && row.right < row.n && (
                <button className="btn small" onClick={() => drill(part)}>
                  Practice more {part.jp} →
                </button>
              )}
            </div>
          )
        })}

        <div className="book-actions">
          {!checked ? (
            <button className="btn primary big" onClick={check}>
              Check answers
            </button>
          ) : (
            <button className="btn" onClick={reset}>
              Clear & redo this paper
            </button>
          )}
        </div>
      </section>
      <audio ref={audio} onEnded={() => setPlaying(null)} />
    </main>
  )
}
