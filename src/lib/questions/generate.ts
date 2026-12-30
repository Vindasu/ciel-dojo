import { KANJI, kunText } from '../../data/words/kanji'
import { VOCAB } from '../../data/words/vocab'
import type { Level, Question, VocabEntry } from '../../data/types'
import { tokenize } from '../japanese/dict'
import { rngOf, shuffle, type Rng } from '../random'
import { corpus } from './sentences'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

// ---------- 漢字読み: realistic wrong readings ----------
const DAKU: Record<string, string> = {
  か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ',
  た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ',
}
const UNDAKU: Record<string, string> = Object.fromEntries(Object.entries(DAKU).map(([a, b]) => [b, a]))
const HANDAKU: Record<string, string> = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ', ば: 'ぱ', び: 'ぴ', ぶ: 'ぷ', べ: 'ぺ', ぼ: 'ぽ' }
const SMALL: Record<string, string> = { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ' }
const O_ROW = 'おこごそぞとどのほぼぽもよろょ'
const U_ROW = 'うくぐすずつづぬふぶぷむゆるゅ'
const E_ROW = 'えけげせぜてでねへべぺめれ'
const GEMINABLE = 'かきくけこさしすせそたちつてとぱぴぷぺぽ'

function readingVariants(r: string): string[] {
  const out = new Set<string>()
  const chars = [...r]
  chars.forEach((c, i) => {
    const before = chars.slice(0, i).join('')
    const after = chars.slice(i + 1).join('')
    // dakuten on/off, handakuten
    if (DAKU[c]) out.add(before + DAKU[c] + after)
    if (UNDAKU[c]) out.add(before + UNDAKU[c] + after)
    if (HANDAKU[c]) out.add(before + HANDAKU[c] + after)
    // small ゃゅょ ↔ big
    if (SMALL[c]) out.add(before + SMALL[c] + after)
    // remove long vowel
    if ((c === 'う' && i > 0 && (O_ROW + U_ROW).includes(chars[i - 1])) || (c === 'い' && i > 0 && (E_ROW + 'い').includes(chars[i - 1])))
      out.add(before + after)
    // remove small っ / add っ
    if (c === 'っ') out.add(before + after)
    if (i > 0 && GEMINABLE.includes(c) && chars[i - 1] !== 'っ' && chars[i - 1] !== 'ん') out.add(before + 'っ' + c + after)
    // add long vowel (こ→こう, しゅ→しゅう) — the classic JLPT trap
    if (i < chars.length - 1 && (O_ROW + 'ゅ').includes(c) && !'うんっ'.includes(chars[i + 1]) && !SMALL[chars[i + 1]])
      out.add(before + c + 'う' + after)
  })
  // ん ↔ (drop)
  out.delete(r)
  return [...out].filter((v) => v.length >= 1 && !/^[っんゃゅょー]/.test(v))
}

// ---------- 表記: visually / semantically similar kanji ----------
const SIMILAR_GROUPS = [
  '待持特時', '買売員', '話語読説', '体休本木', '右左石有', '入人八', '開閉間聞問門', '大太犬天夫', '日目白自', '午牛',
  '先洗', '気汽', '新親', '会合今', '高京', '校交', '雨両', '近遠送運', '早草', '暑者都', '重動働', '軽転',
  '弱強', '広店', '明朝', '暗音意', '夕外名', '東車', '北比', '千干', '万方', '円内肉', '茶菜', '鳥島', '進集',
  '歩走足', '借貸', '知和', '思田', '考老', '教数', '習羽', '終冬', '住主注', '便使', '試式', '題頭顔', '医区',
  '院完', '映英', '屋室', '歌家', '楽薬', '漢館', '去法', '銀根', '兄元光', '研形', '建健', '作昨', '産生',
  '紙低', '始治台', '字子学', '事車', '質貸', '写字', '首道', '秋科料', '乗来', '心必', '真直', '図回', '正止',
  '声売', '世代', '切初', '族旅', '村材林', '短豆', '地池他', '着差', '昼書', '町田', '弟第', '度席', '同回',
  '堂当', '発登', '飯飲', '病痛', '物牛', '文父', '別列', '妹味', '夜液', '野理', '用月', '洋羊', '花化', '海毎',
  '計話', '紙級', '所近', '場湯', '急思', '親新', '森林', '物持', '品口', '風虫', '服報', '番米', '鉄銀', '上下',
  // N3 lookalikes
  '練連', '確催', '識織職', '績積責', '険検験', '観歓', '境競', '復複', '浅残', '泳永', '貸貨', '持特待', '際祭',
  '暖緩', '性姓', '側測則', '帳張', '経軽', '格各', '因困', '晴情清', '洗先', '捕補', '援暖', '倒到', '徒従',
  '能熊', '列例', '断継', '追迫', '幸辛', '季委', '刻劾', '求球救', '減感', '昔借', '費貴', '逃挑', '探深',
  '遅違', '迎仰', '絶色', '婦掃', '頼願', '構講', '識説', '暮墓幕', '疲被', '怒努', '息急', '束東', '夫失',
]
const SIMILAR = new Map<string, string[]>()
for (const g of SIMILAR_GROUPS)
  for (const c of g) SIMILAR.set(c, [...new Set([...(SIMILAR.get(c) ?? []), ...[...g].filter((x) => x !== c)])])

const isKanji = (c: string) => /[一-龯]/.test(c)

const realWords = new Set(VOCAB.map((v) => v.w))

function orthographyVariants(w: string, r: Rng): string[] {
  const chars = [...w]
  const slots = chars.map((c, i) => (isKanji(c) && SIMILAR.has(c) ? i : -1)).filter((i) => i >= 0)
  const out = new Set<string>()
  for (const i of slots)
    for (const alt of SIMILAR.get(chars[i])!) {
      const v = [...chars]
      v[i] = alt
      out.add(v.join(''))
    }
  // double swaps for 2-kanji words if needed
  if (slots.length >= 2) {
    const [i, j] = slots
    for (const a of SIMILAR.get(chars[i])!)
      for (const b of SIMILAR.get(chars[j])!) {
        const v = [...chars]
        v[i] = a
        v[j] = b
        out.add(v.join(''))
      }
  }
  out.delete(w)
  // prefer single swaps first, randomised
  const list = shuffle([...out], r).sort((a, b) => diffCount(a, w) - diffCount(b, w))
  return list.filter((x) => !realWords.has(x) || r() < 0.3)
}
const diffCount = (a: string, b: string) => [...a].filter((c, i) => c !== [...b][i]).length

// ---------- 漢字読み in context: underline the word inside a real sentence from the bank ----------
const KLEVEL = new Map(KANJI.map((k) => [k.k, k.l]))
/** every kanji is on the N5/N4 lists (others are printed with furigana / kana on the test) */
const onList = (w: string) => [...w].every((c) => !isKanji(c) || KLEVEL.has(c))
/** The highest list the word or any of its kanji is on (5 → 4 → 3). */
const wordLevel = (v: VocabEntry): Level => Math.min(v.l, ...[...v.w].map((c) => KLEVEL.get(c) ?? 5)) as Level

/** A sentence that uses v, with the word (plus its okurigana when conjugated) underlined. */
function inContext(v: VocabEntry, r: Rng): { prompt: string; reading: string } | null {
  const hits: { prompt: string; reading: string }[] = []
  const stem = v.w.replace(/[ぁ-ゖ]+$/, '')
  for (const sen of corpus()) {
    if (!sen.includes(stem)) continue
    const segs = tokenize(sen)
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i]
      if (g.word?.w !== v.w || g.word.r !== v.r || !g.reading) continue
      const before = segs.slice(0, i).map((x) => x.text).join('')
      let target = g.text
      let reading = g.reading
      let rest = segs.slice(i + 1).map((x) => x.text).join('')
      if (g.text !== v.w) {
        // conjugated: take the okurigana that follows (書いて / 高くて / 食べました)
        const run = rest.match(/^[ぁ-ゖ]{1,8}/)?.[0] ?? ''
        const tail =
          run.match(/^[ぁ-ゖ]{0,3}?(ませんでした|ました|ません|ます|なかった|ない|って|んで|いて|いで|て|で|た|だ)/)?.[0] ?? run.slice(0, 1)
        target += tail
        reading += tail
        rest = rest.slice(tail.length)
      }
      hits.push({ prompt: `${before}[[${target}]]${rest}`, reading })
      break
    }
  }
  return hits.length ? hits[Math.floor(r() * hits.length)] : null
}

export function genVocab(): Question[] {
  const out: Question[] = []
  const realReadings = new Map<string, string[]>()
  for (const v of VOCAB) realReadings.set(v.w, [...(realReadings.get(v.w) ?? []), v.r])
  const endsInKanji = new Set(VOCAB.filter((o) => isKanji(o.w.at(-1)!)))
  const nouns = [...endsInKanji].filter((o) => onList(o.w))

  for (const v of VOCAB) {
    if (![...v.w].some(isKanji) || !onList(v.w)) continue
    const r = rngOf(hash(v.w + v.r))
    const level = wordLevel(v)
    const ctx = inContext(v, r)
    const answerReading = ctx?.reading ?? v.r
    // 漢字読み — usually lookalike readings (けいけん/けげん, しょくどう/しょくどお); for some nouns,
    // readings of other words the same length, like the test's same-category sets (いし/すな/くさ/えだ)
    let wrong = shuffle(readingVariants(answerReading), r).filter((x) => !(realReadings.get(v.w) ?? []).includes(x))
    if (!ctx && endsInKanji.has(v) && hash(v.w) % 4 === 0) {
      const peers = shuffle(nouns.filter((o) => o.w !== v.w && o.r.length === v.r.length && o.r !== v.r), r).map((o) => o.r)
      if (peers.length >= 3) wrong = peers
    }
    if (wrong.length < 3) {
      const extra = shuffle(
        VOCAB.filter(
          (o) => o.w !== v.w && Math.abs(o.r.length - v.r.length) <= 1 && endsInKanji.has(o) === endsInKanji.has(v),
        ).map((o) => o.r),
        r,
      )
      wrong = [...new Set([...wrong, ...extra])].filter((x) => x !== answerReading)
    }
    const choices = shuffle([answerReading, ...wrong.slice(0, 3)], r)
    out.push({
      id: `kr-${v.w}`,
      level,
      section: 'vocab',
      kind: 'kanji-reading',
      prompt: `${ctx?.prompt ?? `[[${v.w}]]`}
（＿＿＿のことばはひらがなでどう書きますか。）`,
      display: v.w,
      choices,
      answer: choices.indexOf(answerReading),
      explain: `${v.w}（${v.r}）— ${v.m}`,
    })
    // 表記
    const ow = orthographyVariants(v.w, r)
    if (ow.length >= 3) {
      const oc = shuffle([v.w, ...ow.slice(0, 3)], r)
      out.push({
        id: `or-${v.w}`,
        level,
        section: 'vocab',
        kind: 'orthography',
        prompt: `[[${v.r}]]\n（＿＿＿のことばはどう書きますか。）`,
        display: v.r,
        choices: oc,
        answer: oc.indexOf(v.w),
        explain: `${v.r} → ${v.w} — ${v.m}`,
      })
    }
  }
  return out
}

export function genKanji(): Question[] {
  const out: Question[] = []
  const yomi = new Map(KANJI.map((k) => [k.k, `${k.on}　/　${kunText(k.kun)}`]))
  for (const k of KANJI) {
    const r = rngOf(hash(k.k))
    // lookalike kanji first (待/持/特/時), then others from the same level — so the drill trains telling them apart
    const look = new Set(SIMILAR.get(k.k) ?? [])
    const same = [
      ...shuffle(KANJI.filter((o) => look.has(o.k)), r),
      ...shuffle(KANJI.filter((o) => o.k !== k.k && !look.has(o.k) && o.l === k.l), r),
    ]
    const meanings = same
      .map((o) => o.m)
      .filter((m) => m !== k.m)
      .slice(0, 3)
    const mc = shuffle([k.m, ...meanings], r)
    out.push({
      id: `km-${k.k}`,
      level: k.l,
      section: 'kanji',
      kind: 'kanji-meaning',
      prompt: 'What does this kanji mean?',
      display: k.k,
      choices: mc,
      answer: mc.indexOf(k.m),
      explain: `${k.k} — ${k.m}\n音: ${k.on}　訓: ${kunText(k.kun)}`,
    })
    const own = yomi.get(k.k)!
    const yomis = same
      .map((o) => yomi.get(o.k)!)
      .filter((y) => y !== own)
      .slice(0, 3)
    const yc = shuffle([own, ...yomis], r)
    out.push({
      id: `ky-${k.k}`,
      level: k.l,
      section: 'kanji',
      kind: 'kanji-yomi',
      prompt: 'Which readings (音 / 訓) belong to this kanji?',
      display: k.k,
      choices: yc,
      answer: yc.indexOf(own),
      explain: `${k.k} — ${k.m}\n音: ${k.on}　訓: ${kunText(k.kun)}`,
    })
  }
  return out
}
