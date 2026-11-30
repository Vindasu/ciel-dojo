import { KIND_INFO, PAPERS, PASS } from '../data/format'
import type { Kind } from '../data/types'
import type { View } from '../types'
import { Cat } from './Cat'

export function Guide({ go, level }: { go: (v: View) => void; level: 4 | 5 }) {
  const p = PASS[level]
  return (
    <main className="guide">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <h1 className="page-h">
        試験の日 · Test-day guide <small>N{level}</small>
      </h1>

      <section className="card guide-hero">
        <Cat type="shuna" scale={5} bubble="ファイト！" />
        <div>
          <p className="big-date">Sunday, December 6, 2026</p>
          <p>Second JLPT of 2026. Three papers in one sitting, with breaks between them.</p>
        </div>
      </section>

      <section className="card">
        <h2 className="h-mini">The test is 3 papers, scored as 2 sections</h2>
        <p className="fine">
          “Kanji” is not its own paper — kanji reading and writing are 問題1–2 of the vocabulary paper. This app has a separate Kanji drill as a foundation, plus one section per real test chunk.
        </p>
        <div className="papers small">
          {PAPERS.map((pp) => (
            <div key={pp.id} className="paper">
              <h3>{pp.jp}</h3>
              <p className="paper-time">⏳ {pp.minutes[level]} min</p>
              <ul>
                {(Object.entries(pp.counts[level]) as [Kind, number][]).map(([k, n], i) => (
                  <li key={k}>
                    <span>問題{i + 1} {KIND_INFO[k].jp}</span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <table className="kt">
          <thead>
            <tr><th>Scoring section</th><th>Range</th><th>Minimum</th></tr>
          </thead>
          <tbody>
            <tr><td>言語知識（文字・語彙・文法）・読解</td><td>0–120</td><td>{p.lk}</td></tr>
            <tr><td>聴解 Listening</td><td>0–60</td><td>{p.listen}</td></tr>
            <tr><td><b>Total to pass</b></td><td>0–180</td><td><b>{p.total}</b></td></tr>
          </tbody>
        </table>
        <p className="fine">
          Scores are scaled (equated), not raw percentages — so treat the app’s mock estimate as a guide. You must clear <i>both</i> minimums and the total.
        </p>
      </section>

      <section className="card">
        <h2 className="h-mini">What’s new for December 2026</h2>
        <ul className="tips">
          <li><b>New check-in time</b> on the schedule, and <b>no entry after check-in ends</b> — the old late-arrival allowance is gone. Arrive early.</li>
          <li>Start times moved earlier from December 2025 — check the time on <i>your</i> test voucher, not last year’s.</li>
          <li><b>Phones and any device that can photograph or communicate</b> must stay off and put away until the very end — including during breaks.</li>
          <li>Score reports now include a <b>CEFR reference level</b> (since Dec 2025).</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h-mini">Bring</h2>
        <ul className="tips">
          <li>Test voucher (受験票) with photo attached</li>
          <li>Photo ID</li>
          <li>HB / No.2 pencils and an eraser (no pens; mechanical pencils are not allowed at many sites)</li>
          <li>A plain analog/digital watch — no smartwatches</li>
          <li>Water and a snack for the breaks; a layer in case the room is cold</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h-mini">Strategy by paper</h2>
        <ul className="tips">
          <li><b>文字・語彙 (25 min):</b> fast — about 50 seconds per item. In 漢字読み, watch for long vowels (ょう vs ょ), small っ, and ゛. Don’t overthink; flag and move on.</li>
          <li><b>文法 (first half of 55 min):</b> for ★ questions, write the order 1-2-3-4 in the booklet first, then pick the ★ piece. Read the whole sentence before choosing.</li>
          <li><b>読解:</b> read the <i>question</i> first, then the passage. For 情報検索 (timetables/flyers), hunt for conditions in the question (day, price, “not resident”, ※ notes).</li>
          <li><b>Leave ~20 minutes of paper 2 for reading</b> — grammar is where people burn time.</li>
          <li><b>聴解 (35 min):</b> each item plays <i>once</i>. In 課題理解 listen for what happens <i>first</i> (まず) and for changes of plan (じゃあ / やっぱり / でも). In 即時応答 the answer choices are spoken only — decide right away and let go.</li>
          <li>There’s no penalty for guessing — never leave a bubble blank.</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h-mini">Official sources</h2>
        <ul className="tips links">
          <li><a href="https://www.jlpt.jp/e/guideline/testsections.html" target="_blank" rel="noopener noreferrer">jlpt.jp — Test sections &amp; times</a></li>
          <li><a href="https://www.jlpt.jp/e/samples/sample09.html" target="_blank" rel="noopener noreferrer">jlpt.jp — Official N4 sample questions</a></li>
          <li><a href="https://www.jlpt.jp/e/reference/materials.html" target="_blank" rel="noopener noreferrer">jlpt.jp — Official practice workbooks</a></li>
          <li><a href="https://www.jlpt.jp/e/about/points.html" target="_blank" rel="noopener noreferrer">jlpt.jp — Pass marks &amp; scoring</a></li>
        </ul>
      </section>
    </main>
  )
}
