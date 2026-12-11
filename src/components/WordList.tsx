import { useMemo, useState } from 'react'
import type { Level } from '../data/types'
import { VOCAB } from '../data/vocab'
import { speakLines } from '../lib/speech'
import type { View } from '../types'
import { Ruby } from './LookupText'
import { Pitch, pitchName, pitchOf, morae } from './Pitch'

// 単語リスト — every vocab word with its reading, pitch accent and meaning.

export function WordList({ go, level }: { go: (v: View) => void; level: Level }) {
  const [lv, setLv] = useState<Level>(level)
  const [q, setQ] = useState('')
  const words = useMemo(() => {
    const s = q.trim().toLowerCase()
    return VOCAB.filter((v) => v.l === lv && (!s || v.w.includes(s) || v.r.includes(s) || v.m.toLowerCase().includes(s)))
  }, [lv, q])
  const withPitch = VOCAB.filter((v) => v.l === lv && pitchOf(v) !== undefined).length
  return (
    <main className="setup word-list">
      <button className="back" onClick={() => go({ v: 'home' })}>← home</button>
      <header className="card setup-head sec-vocab">
        <span className="sec-icon big" aria-hidden>語</span>
        <div>
          <h1>
            単語リスト <small>Word list · pitch accent</small>
          </h1>
          <p>
            The pink line shows which morae are high. A drop mark is where the pitch falls; ▸ shows whether a following particle (が, を…) stays high or
            drops. Tap a word to hear it.
          </p>
        </div>
      </header>
      <div className="wl-bar">
        <div className="seg" role="radiogroup" aria-label="level">
          {([5, 4, 3] as const).map((l) => (
            <button key={l} role="radio" aria-selected={lv === l} onClick={() => setLv(l)}>N{l}</button>
          ))}
        </div>
        <input className="wl-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="search 漢字 / かな / English" aria-label="search words" />
        <span className="fine">{words.length} words · pitch for {withPitch}</span>
      </div>
      <ul className="card wl">
        {words.map((v) => {
          const n = pitchOf(v)
          return (
            <li key={v.w + v.r}>
              <button className="wl-w" onClick={() => void speakLines([{ s: 'N', t: v.w }], 0.85)}>
                {/[一-龯]/.test(v.w) ? <Ruby text={v.w} reading={v.r} /> : v.w}
              </button>
              <span className="wl-p">{n !== undefined ? <Pitch reading={v.r} n={n} /> : <span className="fine">{v.r}</span>}</span>
              <span className="wl-m">
                {v.m}
                {n !== undefined && <small>{pitchName(n, morae(v.r).length)}</small>}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="fine">Pitch data: Kanjium (CC BY-SA 4.0). Where a word has more than one accepted pattern, the first is shown.</p>
    </main>
  )
}
