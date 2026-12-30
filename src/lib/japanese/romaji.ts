// Turns romaji into hiragana as you type, like WaniKani. Kana you type yourself is left alone.

const T: Record<string, string> = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ', ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', si: 'し', shi: 'し', su: 'す', se: 'せ', so: 'そ', za: 'ざ', zi: 'じ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', ti: 'ち', chi: 'ち', tu: 'つ', tsu: 'つ', te: 'て', to: 'と', da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ', ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ', pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も', ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ', la: 'ら', li: 'り', lu: 'る', le: 'れ', lo: 'ろ',
  wa: 'わ', wo: 'を', we: 'うぇ', wi: 'うぃ', nn: 'ん', "n'": 'ん',
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ', je: 'じぇ', sha: 'しゃ', shu: 'しゅ', sho: 'しょ', she: 'しぇ', cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', che: 'ちぇ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', xtu: 'っ', xtsu: 'っ', ltu: 'っ', '-': 'ー',
}
// the きゃ kind: kya, sya, nya…
for (const [c, k] of Object.entries({ k: 'き', g: 'ぎ', s: 'し', z: 'じ', j: 'じ', t: 'ち', c: 'ち', d: 'ぢ', n: 'に', h: 'ひ', b: 'び', p: 'ぴ', m: 'み', r: 'り' }))
  for (const [v, y] of [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']]) T[c + 'y' + v] ??= k + y

const VOWEL = /[aeiou]/

/** Converts what's typed so far. An "n" at the end waits for the next key, unless this is `final`. */
export function toKana(input: string, final = false): string {
  const s = input.toLowerCase()
  let out = ''
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (!/[a-z'\-]/.test(c)) {
      out += c
      i++
      continue
    }
    // double letters make a small っ (kk, tt, ss…, but not nn)
    if (c !== 'n' && /[a-z]/.test(c) && !VOWEL.test(c) && s[i + 1] === c) {
      out += 'っ'
      i++
      continue
    }
    if (c === 't' && s[i + 1] === 'c' && s[i + 2] === 'h') {
      out += 'っ'
      i++
      continue
    }
    // "nn" before a vowel is ん plus な行 (konnichiha → こんにちは)
    if (c === 'n' && s[i + 1] === 'n' && s[i + 2] && /[aeiouy]/.test(s[i + 2])) {
      out += 'ん'
      i++
      continue
    }
    // n before any consonant but y is ん
    if (c === 'n' && s[i + 1] && !VOWEL.test(s[i + 1]) && s[i + 1] !== 'y' && s[i + 1] !== 'n' && s[i + 1] !== "'") {
      out += 'ん'
      i++
      continue
    }
    let hit = ''
    for (const len of [4, 3, 2, 1]) {
      const chunk = s.slice(i, i + len)
      if (T[chunk]) {
        hit = chunk
        break
      }
    }
    if (hit) {
      out += T[hit]
      i += hit.length
    } else {
      out += c // not finished yet (k, sh, ky…)
      i++
    }
  }
  if (final) out = out.replace(/n$/, 'ん')
  return out
}

/** カタカナ → ひらがな, so on'yomi can be compared. */
export const hira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
