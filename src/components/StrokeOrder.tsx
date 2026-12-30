import { useEffect, useState } from 'react'

interface Strokes {
  /** the strokes in writing order, on a 109×109 grid */
  p: string[]
  /** where each stroke's number goes */
  n: [number, number][]
}

// Stroke data from KanjiVG (© Ulrich Apel, CC BY-SA 3.0). It's a big file, so only get it once someone needs it.
let cache: Promise<Record<string, Strokes>> | null = null
const load = (): Promise<Record<string, Strokes>> =>
  (cache ??= fetch('./strokes.json')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({})) as Promise<Record<string, Strokes>>)

/** Draws a kanji stroke by stroke, then shows every step in a row like a textbook 書き順 chart. */
export function StrokeOrder({ kanji }: { kanji: string }) {
  const [data, setData] = useState<Strokes | null | undefined>(undefined)
  const [run, setRun] = useState(0) // bump this to replay

  useEffect(() => {
    let live = true
    load().then((all) => live && setData(all[kanji] ?? null))
    return () => {
      live = false
    }
  }, [kanji])

  if (data === undefined) return <div className="so so-loading" aria-hidden />
  if (data === null) return null
  const n = data.p.length
  const per = Math.min(0.6, 4 / n) // seconds per stroke, quicker for kanji with lots of them

  return (
    <div className="so" onClick={(e) => e.stopPropagation()}>
      <div className="so-main">
        <svg viewBox="0 0 109 109" className="so-big" role="img" aria-label={`Stroke order for ${kanji}, ${n} strokes`} key={run}>
          <path d="M54.5 2v105M2 54.5h105" className="so-guide" />
          {data.p.map((d, i) => (
            <path key={`g${i}`} d={d} className="so-ghost" />
          ))}
          {data.p.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              className="so-stroke"
              style={{ animationDelay: `${i * per}s`, animationDuration: `${per * 0.9}s` }}
            />
          ))}
          {data.n.map(([x, y], i) => (
            <text key={`t${i}`} x={x} y={y} className="so-num" style={{ animationDelay: `${i * per}s` }}>
              {i + 1}
            </text>
          ))}
        </svg>
        <div className="so-side">
          <b>書き順</b>
          <span>{n} strokes</span>
          <button className="btn small" onClick={() => setRun((r) => r + 1)}>▶ replay</button>
        </div>
      </div>
      <div className="so-steps" aria-hidden>
        {data.p.map((_, k) => (
          <svg key={k} viewBox="0 0 109 109" className="so-step">
            {data.p.map((d, i) => (i <= k ? <path key={i} d={d} className={i === k ? 'so-cur' : 'so-done'} /> : null))}
          </svg>
        ))}
      </div>
    </div>
  )
}
