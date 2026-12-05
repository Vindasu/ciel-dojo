import { PITCH } from '../data/pitch'
import type { DictWord } from '../lib/dict'

// Pitch accent drawn the usual way: a line over the high morae, with a drop mark
// where the pitch falls. Number = downstep position (0 = flat / heiban).

const SMALL = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ]/

export function morae(kana: string): string[] {
  const out: string[] = []
  for (const ch of kana) {
    if (SMALL.test(ch) && out.length) out[out.length - 1] += ch
    else out.push(ch)
  }
  return out
}

/** Counters and forms the dataset doesn't list (standard Tokyo pitch). */
const EXTRA: Record<string, number> = {
  '九時|くじ': 1, '一分|いっぷん': 1, '六分|ろっぷん': 1, '十分|じゅっぷん': 1, '来ます|きます': 2, '六百|ろっぴゃく': 4, '一万円|いちまんえん': 3, '北口|きたぐち': 0,
}

export function pitchOf(w: { w: string; r: string }): number | undefined {
  const n = PITCH[w.w + '|' + w.r] ?? EXTRA[w.w + '|' + w.r]
  if (n !== undefined) return n
  // 勉強する keeps the accent of 勉強
  if (w.w.endsWith('する') && w.r.endsWith('する')) return PITCH[w.w.slice(0, -2) + '|' + w.r.slice(0, -2)]
  return undefined
}

const NAME = ['heiban (flat)', 'atamadaka (high start, then drops)', 'nakadaka (drops in the middle)', 'odaka (drops after the word)']
export function pitchName(n: number, len: number) {
  return n === 0 ? NAME[0] : n === 1 ? NAME[1] : n >= len ? NAME[3] : NAME[2]
}

/** The reading with the pitch drawn over it. */
export function Pitch({ reading, n, label = true }: { reading: string; n: number; label?: boolean }) {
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
        {/* particle slot: shows whether a following が stays high (heiban) or drops (odaka) */}
        <span className={`pm pt ${n === 0 ? 'hi' : 'lo'}`}>▸</span>
      </span>
      {label && <span className="pm-n">[{n}]</span>}
    </span>
  )
}

/** "pitch ⟨marked reading⟩ [n] heiban" line for a dictionary word, if the accent is known. */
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
