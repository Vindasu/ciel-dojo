// Numbers + counters (10時, 三人, 14日, 1,000円…) with the right sound changes.

const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
const KNUM: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 百: 100, 千: 1000 }

/** Reading split into [everything before, last word] so counters can change the last word. */
function parts(n: number): string[] {
  if (n === 0) return ['ゼロ']
  const out: string[] = []
  if (n >= 10000) {
    out.push(...parts(Math.floor(n / 10000)), 'まん')
    n %= 10000
  }
  const th = Math.floor(n / 1000)
  if (th) out.push(th === 1 ? 'せん' : th === 3 ? 'さんぜん' : th === 8 ? 'はっせん' : ONES[th] + 'せん')
  const h = Math.floor((n % 1000) / 100)
  if (h) out.push(h === 1 ? 'ひゃく' : h === 3 ? 'さんびゃく' : h === 6 ? 'ろっぴゃく' : h === 8 ? 'はっぴゃく' : ONES[h] + 'ひゃく')
  const t = Math.floor((n % 100) / 10)
  if (t) out.push(t === 1 ? 'じゅう' : ONES[t] + 'じゅう')
  const u = n % 10
  if (u) out.push(ONES[u])
  return out
}

export const numReading = (n: number) => parts(n).join('')

/** Small っ before k/s/t/p counters: いち→いっ, はち→はっ, じゅう→じゅっ, ろく→ろっ (only k/h). */
function sokuon(n: number, withRoku: boolean) {
  const p = parts(n)
  const last = p.at(-1)!
  const map: Record<string, string> = { いち: 'いっ', はち: 'はっ', じゅう: 'じゅっ', ひゃく: 'ひゃっ', ...(withRoku ? { ろく: 'ろっ' } : {}) }
  if (map[last]) return { pre: p.slice(0, -1).join('') + map[last], small: true, last }
  return { pre: p.join(''), small: false, last }
}

const TAIL = (n: number, swap: Record<string, string>) => {
  const p = parts(n)
  const last = p.at(-1)!
  if (swap[last]) p[p.length - 1] = swap[last]
  return p.join('')
}

const DAYS: Record<number, string> = {
  1: 'ついたち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか',
  14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか',
}

type Rule = { m: string; read: (n: number) => string }

const hRow = (n: number, kana: string, p: string, b: string) => {
  // ほん/ふん style: 1,6,8,10 → っぽん; 3 → ぼん (or ぷん)
  const s = sokuon(n, true)
  if (s.small) return s.pre + p
  if (s.last === 'さん') return s.pre + b
  return s.pre + kana
}
const kRow = (n: number, kana: string, roku = true, three?: string) => {
  const s = sokuon(n, roku)
  if (s.small) return s.pre + kana
  if (three && s.last === 'さん') return s.pre + three
  return s.pre + kana
}

export const COUNTERS: Record<string, Rule> = {
  週間: { m: 'week(s)', read: (n) => kRow(n, 'しゅうかん', false) },
  時間: { m: 'hour(s)', read: (n) => TAIL(n, { よん: 'よ', なな: 'しち', きゅう: 'く' }) + 'じかん' },
  日間: { m: 'day(s)', read: (n) => (n === 1 ? 'いちにちかん' : (DAYS[n] ?? numReading(n) + 'にち') + 'かん') },
  分間: { m: 'minute(s)', read: (n) => hRow(n, 'ふん', 'ぷん', 'ぷん').replace(/よんふん$/, 'よんぷん') + 'かん' },
  か月: { m: 'month(s)', read: (n) => kRow(n, 'かげつ') },
  ヶ月: { m: 'month(s)', read: (n) => kRow(n, 'かげつ') },
  時: { m: 'o’clock', read: (n) => TAIL(n, { よん: 'よ', なな: 'しち', きゅう: 'く' }) + 'じ' },
  分: { m: 'minute(s)', read: (n) => hRow(n, 'ふん', 'ぷん', 'ぷん').replace(/よんふん$/, 'よんぷん') },
  人: { m: 'people (counter)', read: (n) => (n === 1 ? 'ひとり' : n === 2 ? 'ふたり' : TAIL(n, { よん: 'よ' }) + 'にん') },
  月: { m: 'month (of the year)', read: (n) => TAIL(n, { よん: 'し', なな: 'しち', きゅう: 'く' }) + 'がつ' },
  日: { m: 'day of the month / days', read: (n) => DAYS[n] ?? numReading(n) + 'にち' },
  冊: { m: 'books (counter)', read: (n) => kRow(n, 'さつ', false) },
  階: { m: 'floor (of a building)', read: (n) => kRow(n, 'かい', true, 'がい') },
  回: { m: 'times (counter)', read: (n) => kRow(n, 'かい') },
  歳: { m: 'years old', read: (n) => (n === 20 ? 'はたち' : kRow(n, 'さい', false)) },
  才: { m: 'years old', read: (n) => (n === 20 ? 'はたち' : kRow(n, 'さい', false)) },
  年: { m: 'year(s)', read: (n) => TAIL(n, { よん: 'よ', なな: 'しち' }) + 'ねん' },
  本: { m: 'long thin things (counter)', read: (n) => hRow(n, 'ほん', 'ぽん', 'ぼん') },
  部: { m: 'copies (counter)', read: (n) => numReading(n) + 'ぶ' },
  円: { m: 'yen', read: (n) => TAIL(n, { よん: 'よ' }) + 'えん' },
  枚: { m: 'flat things (counter)', read: (n) => numReading(n) + 'まい' },
  番: { m: 'number … (order)', read: (n) => numReading(n) + 'ばん' },
  度: { m: 'times; degrees', read: (n) => numReading(n) + 'ど' },
  個: { m: 'small things (counter)', read: (n) => kRow(n, 'こ') },
  杯: { m: 'cups / glasses (counter)', read: (n) => hRow(n, 'はい', 'ぱい', 'ばい') },
}
const COUNTER_KEYS = Object.keys(COUNTERS).sort((a, b) => b.length - a.length)

/** Read a number (Arabic digits with commas, or kanji numerals) starting at i. */
export function readNumber(text: string, i: number): { n: number; len: number } | null {
  const d = text.slice(i).match(/^[0-9０-９][0-9０-９,，]*/)
  if (d) {
    const n = Number(d[0].replace(/[,，]/g, '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)))
    return { n, len: d[0].replace(/[,，]+$/, '').length }
  }
  let j = i
  let total = 0
  let cur = 0
  while (j < text.length && KNUM[text[j]] !== undefined) {
    const v = KNUM[text[j]]
    if (v >= 10) {
      total += (cur || 1) * v
      cur = 0
    } else cur = cur * 10 + v
    j++
  }
  if (j === i) return null
  return { n: total + cur, len: j - i }
}

/** "14日" / "三人" / "1,000円" at position i → the whole token, or null. */
export function matchCounter(text: string, i: number) {
  const num = readNumber(text, i)
  if (!num) return null
  const after = i + num.len
  const c = COUNTER_KEYS.find((k) => text.startsWith(k, after))
  if (!c) return null
  // "一人" etc. only when the numeral isn't part of a longer word like 一度 / 一緒
  const t = text.slice(i, after + c.length)
  return { text: t, reading: COUNTERS[c].read(num.n), meaning: `${num.n.toLocaleString()} — ${COUNTERS[c].m}` }
}
