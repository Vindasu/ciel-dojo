import { GLOSS } from '../data/notes'
import type { Question } from '../data/types'
import { LookupText } from './LookupText'

const NUM = ['1', '2', '3', '4']

/** Prompt with the blank （　） filled by the correct answer, highlighted. */
function Filled({ q }: { q: Question }) {
  if (!q.prompt.includes('（　）')) return null
  return (
    <p className="ex-filled">
      <LookupText text={q.prompt.split('（　）').join(`{{${q.choices[q.answer]}}}`)} />
    </p>
  )
}

/**
 * Full explanation for one question: completed sentence, translation, the grammar point,
 * and a line for every wrong choice saying what it means / why it doesn't fit.
 */
export function Explain({ q, chosen, filled = true }: { q: Question; chosen?: number; filled?: boolean }) {
  const others = q.choices
    .map((c, i) => {
      const w = q.why?.[c] ?? GLOSS[c]
      return { c, i, why: w?.startsWith(`${c} = `) ? w.slice(c.length + 3) : w }
    })
    .filter((o) => o.i !== q.answer && (o.why || o.i === chosen))
  const showOthers = !q.spokenChoices && q.kind !== 'composition' && others.length > 0
  return (
    <div className="ex">
      {filled && <Filled q={q} />}
      {q.en && <p className="ex-en">{q.en.startsWith('"') ? q.en : `“${q.en}”`}</p>}
      {q.explain && (
        <div className="ex-point">
          <span className="ex-tag">{q.section === 'grammar' ? 'Grammar point' : 'Why'}</span>
          <LookupText text={q.explain} className="explain" />
        </div>
      )}
      {showOthers && (
        <div className="ex-others">
          <span className="ex-tag">Why not the others?</span>
          <ul>
            {others.map((o) => (
              <li key={o.i} className={o.i === chosen ? 'yours' : ''}>
                <b>
                  {NUM[o.i]} <LookupText text={o.c} />
                </b>
                {o.i === chosen && <em> your pick</em>}
                {o.why ? <> — <LookupText text={o.why} /></> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
