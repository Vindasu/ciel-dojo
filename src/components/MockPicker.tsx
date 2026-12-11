import { KIND_INFO, PAPERS, PASS, type Paper } from '../data/format'
import type { Kind, Level, LevelPick, Question } from '../data/types'
import { levelNum, questionsFor } from '../lib/gen'
import type { UserData } from '../lib/progress'
import type { QuizCfg, View } from '../types'

function shuffle<T>(a: T[]) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** Assemble a paper with the official number of items per 問題 (as many as the bank allows). */
export function buildPaper(paper: Paper, level: Level): { qs: Question[]; short: number } {
  const pick: LevelPick = `N${level}`
  const out: Question[] = []
  let short = 0
  for (const [kind, n] of Object.entries(paper.counts[level]) as [Kind, number][]) {
    const pool = questionsFor(pick, KIND_INFO[kind].section, [kind])
    const groups = new Map<string, Question[]>()
    const singles: Question[] = []
    for (const q of pool) {
      if (q.group) groups.set(q.group, [...(groups.get(q.group) ?? []), q])
      else singles.push(q)
    }
    const picked: Question[] = []
    for (const g of shuffle([...groups.values()])) {
      if (picked.length >= n) break
      picked.push(...g)
    }
    // like the real paper, 漢字読み items underline a word inside a sentence — use those first
    const inSentence = (q: Question) => !q.prompt.startsWith('[[')
    const ordered = [...shuffle(singles.filter(inSentence)), ...shuffle(singles.filter((q) => !inSentence(q)))]
    picked.push(...ordered.slice(0, Math.max(0, n - picked.length)))
    short += Math.max(0, n - picked.length)
    out.push(...picked)
  }
  return { qs: out, short }
}

export function MockPicker({ data, go, start }: { data: UserData; go: (v: View) => void; start: (c: QuizCfg) => void }) {
  const level = levelNum(data.level)
  const pass = PASS[level]
  return (
    <main className="setup">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <header className="card setup-head sec-mock">
        <span className="sec-icon big" aria-hidden>試</span>
        <div>
          <h1>模擬試験 <small>N{level} mock exam</small></h1>
          <p>
            Same structure and time limit as the real paper. No feedback until you submit. Listening plays each item once.
            Pass line for N{level}: <b>{pass.total}/180</b> overall, and at least {pass.reading ? <><b>{pass.lk}/60</b> in Language Knowledge, <b>{pass.reading}/60</b> in Reading</> : <><b>{pass.lk}/120</b> in Language Knowledge + Reading</>} and <b>{pass.listen}/60</b> in Listening.
          </p>
        </div>
      </header>
      {level !== 3 && <button className="card book-link" onClick={() => go({ v: 'book' })}>
        <span className="sec-icon" aria-hidden>本</span>
        <span>
          <b>Practice book check 公式問題集</b>
          <small>Do a paper from the N4 practice book (N4 only), tap your answers, get graded per 問題 and drill your weak types. Book audio plays here too.</small>
        </span>
        <span aria-hidden>→</span>
      </button>}
      <div className="papers">
        {PAPERS.map((p) => {
          const counts = Object.entries(p.counts[level]) as [Kind, number][]
          const total = counts.reduce((a, [, n]) => a + n, 0)
          return (
            <div key={p.id} className="card paper">
              <h2>{p.jp}</h2>
              <p className="paper-en">{p.en}</p>
              <p className="paper-time">⏳ {p.minutes[level]} min · {total} items</p>
              <ul>
                {counts.map(([k, n]) => (
                  <li key={k}>
                    <span>{KIND_INFO[k].jp}</span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
              <button
                className="btn primary"
                onClick={() => {
                  const { qs } = buildPaper(p, level)
                  start({ mode: 'mock', title: `N${level} ${p.jp}`, questions: qs, perQ: null, paper: p, level })
                }}
              >
                Begin paper
              </button>
            </div>
          )
        })}
      </div>
      <p className="fine center">
        If the question bank has fewer items of a type than the real test, the paper uses all that are available and the timer stays the official length.
      </p>
    </main>
  )
}
