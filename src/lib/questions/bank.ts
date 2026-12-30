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
import type { Kind, LevelPick, Question, Section } from '../../data/types'
import { levelMatch } from '../level'
import { genKanji, genVocab } from './generate'

let cache: Question[] | null = null
export function allQuestions(): Question[] {
  if (!cache)
    cache = [
      ...genKanji(),
      ...genVocab(),
      ...vocabAuthoredQuestions(),
      ...grammarQuestions(),
      ...moreQuestions(),
      ...bookStyleQuestions(),
      ...n5Questions(),
      ...readingQuestions(),
      ...listeningQuestions(),
      ...n3GrammarQuestions(),
      ...n3GrammarPoints(),
      ...n3VocabQuestions(),
      ...n3ReadingQuestions(),
      ...n3ListeningQuestions(),
    ].filter((q) => q.answer >= 0 && new Set(q.choices).size === q.choices.length)
  return cache
}

export function questionsFor(pick: LevelPick, section?: Section, kinds?: Kind[]) {
  return allQuestions().filter(
    (q) => levelMatch(q.level, pick) && (!section || q.section === section) && (!kinds || kinds.includes(q.kind)),
  )
}

let ids: Map<string, Question> | null = null
export const byId = () => (ids ??= new Map(allQuestions().map((q) => [q.id, q])))
