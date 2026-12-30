import type { DictWord } from '../lib/japanese/dict'
import { morae, pitchName, pitchOf } from '../lib/japanese/pitch'

// Pitch accent drawn the usual way: a line over the high part, with a mark where it drops.
// The number says which mora it drops after. 0 means it never does.

export function Pitch({ reading, n }: { reading: string; n: number }) {
  const ms = morae(reading)
  const high = (i: number) => (n === 1 ? i === 0 : i > 0 && (n === 0 || i < n))
  return (
    <span className="pitch" title={`[${n}] ${pitchName(n, ms.length)}`}>
      <span className="pm-row">
        {ms.map((m, i) => (
          <span key={i} className={`pm ${high(i) ? 'hi' : 'lo'} ${n > 0 && i === n - 1 ? 'drop' : ''} ${i > 0 && high(i) && !high(i - 1) ? 'rise' : ''}`}>
            {m}
          </span>
        ))}
        {/* room for a particle, to show if a が after it stays high or drops */}
        <span className={`pm pt ${n === 0 ? 'hi' : 'lo'}`}>▸</span>
      </span>
      <span className="pm-n">[{n}]</span>
    </span>
  )
}

/** The pitch line for a word, if we know its accent. */
export function PitchLine({ w }: { w: DictWord }) {
  const n = pitchOf(w)
  if (n === undefined || !/^[ぁ-ゖァ-ヺー]+$/.test(w.r)) return null
  return (
    <p className="pitch-line">
      <span className="pl-h">pitch</span>
      <Pitch reading={w.r} n={n} />
      <small>{pitchName(n, morae(w.r).length)}</small>
    </p>
  )
}
