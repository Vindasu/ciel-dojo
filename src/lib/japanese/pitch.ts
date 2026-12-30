import { PITCH } from '../../data/words/pitch'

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
