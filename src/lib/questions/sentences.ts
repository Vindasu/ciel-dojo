import { bookStyleQuestions } from '../../data/questions/bookStyle'
import { grammarQuestions } from '../../data/questions/grammar'
import { listeningQuestions } from '../../data/questions/listening'
import { n3GrammarQuestions } from '../../data/questions/n3Grammar'
import { n3GrammarPoints } from '../../data/questions/n3GrammarPoints'
import { n3ListeningQuestions } from '../../data/questions/n3Listening'
import { n3ReadingQuestions } from '../../data/questions/n3Reading'
import { n3VocabQuestions } from '../../data/questions/n3Vocab'
import { moreQuestions } from '../../data/questions/n4Extra'
import { n5Questions } from '../../data/questions/n5Extra'
import { readingQuestions } from '../../data/questions/reading'
import { vocabAuthoredQuestions } from '../../data/questions/vocab'
import { lookupAt, tokenize, type DictWord } from '../japanese/dict'

/** Adds the short, plain sentences in `text` to `out`. */
function addSentences(out: Set<string>, text: string) {
  for (let line of text.split(/(?<=[。！？])|\n/)) {
    line = line.replace(/^[AB]「|^「|」$/g, '').replace(/\[\[|\]\]|\{\{|\}\}/g, '').trim()
    if (line.length >= 6 && line.length <= 36 && !/[（＿［「」]/.test(line)) out.add(line)
  }
}

let sentences: string[] | null = null
/** Sentences from the grammar, vocab and reading questions, with the blanks filled in. */
export function corpus(): string[] {
  if (sentences) return sentences
  const out = new Set<string>()
  const qs = [...grammarQuestions(), ...moreQuestions(), ...vocabAuthoredQuestions(), ...readingQuestions(), ...n3GrammarQuestions(), ...n3GrammarPoints(), ...n3VocabQuestions(), ...n3ReadingQuestions()]
  for (const q of qs) {
    if (q.kind === 'composition' || q.kind === 'usage' || q.kind === 'paraphrase') continue
    addSentences(out, q.prompt.includes('（　）') ? q.prompt.split('（　）').join(q.choices[q.answer]) : q.prompt)
    addSentences(out, q.passage ?? '')
  }
  return (sentences = [...out])
}

let exCorpus: string[] | null = null
/** The same plus the listening scripts, shortest first. */
function exampleCorpus(): string[] {
  if (exCorpus) return exCorpus
  const out = new Set(corpus())
  for (const q of [...listeningQuestions(), ...bookStyleQuestions(), ...n5Questions(), ...n3ListeningQuestions()]) {
    for (const l of q.audio ?? []) addSentences(out, l.t)
    addSentences(out, q.passage ?? '')
  }
  return (exCorpus = [...out].sort((a, b) => a.length - b.length))
}

export interface Example {
  before: string
  word: string
  after: string
}
const exCache = new Map<string, Example[]>()

/**
 * Short sentences from the question bank that use this word (conjugated forms count).
 * `avoid` = text already on screen: sentences that overlap it are skipped, so a
 * hover never fills in the blank of the question being answered.
 */
export function exampleSentences(w: DictWord, n = 2, avoid = ''): Example[] {
  const key = w.w + '|' + w.r
  let all = exCache.get(key)
  if (!all) {
    all = []
    const kana = !/[一-龯々]/.test(w.w)
    const probe = kana ? w.w.slice(0, 2) : w.w.replace(/[ぁ-ゖ]+$/, '')
    for (const sen of exampleCorpus()) {
      if (all.length >= 12) break
      if (!sen.includes(probe)) continue
      if (kana) {
        for (let i = sen.indexOf(probe); i >= 0; i = sen.indexOf(probe, i + 1)) {
          const h = lookupAt(sen, i)
          if (h?.word === w) {
            all.push({ before: sen.slice(0, h.start), word: h.text, after: sen.slice(h.end) })
            break
          }
        }
        continue
      }
      let pos = 0
      for (const g of tokenize(sen)) {
        if (g.word === w) {
          const rest = sen.slice(pos + g.text.length)
          const tail = g.text === w.w ? '' : (rest.match(/^[ぁ-ゖ]{0,3}?(ませんでした|ました|ません|ます|なかった|ない|って|んで|いて|いで|て|で|た|だ)/)?.[0] ?? '')
          all.push({ before: sen.slice(0, pos), word: g.text + tail, after: rest.slice(tail.length) })
          break
        }
        pos += g.text.length
      }
    }
    exCache.set(key, all)
  }
  // the text either side of each blank （　） on screen: a sentence holding both would fill it in
  const blanks: [string, string][] = []
  const bits = avoid.split('（　）')
  for (let i = 0; i + 1 < bits.length; i++) blanks.push([bits[i].slice(-4), bits[i + 1].slice(0, 4)])
  const overlaps = (s: string) => {
    if (!avoid) return false
    for (let i = 0; i + 8 <= s.length; i++) if (avoid.includes(s.slice(i, i + 8))) return true
    return blanks.some(([a, b]) => (a.length >= 2 && s.includes(a)) || (b.length >= 2 && s.includes(b) && a.length < 2))
  }
  // prefer sentences around 10–24 characters: long enough for context, short enough to read at a glance
  const score = (e: Example) => Math.abs(e.before.length + e.word.length + e.after.length - 16)
  return all
    .filter((e) => !overlaps(e.before + e.word + e.after))
    .sort((a, b) => score(a) - score(b))
    .slice(0, n)
}
