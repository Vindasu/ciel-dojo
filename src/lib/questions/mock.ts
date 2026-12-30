import { KIND_INFO, type Paper } from '../../data/format'
import type { Kind, Level, LevelPick, Question } from '../../data/types'
import { shuffle } from '../random'
import { questionsFor } from './bank'

/** Assemble a paper with the official number of items per 問題 (as many as the bank allows). */
export function buildPaper(paper: Paper, level: Level): Question[] {
  const pick: LevelPick = `N${level}`
  const out: Question[] = []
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
    out.push(...picked)
  }
  return out
}
