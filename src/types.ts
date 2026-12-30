import type { Paper } from './data/format'
import type { Level, Question, Section } from './data/types'
import type { SessionLog } from './lib/progress'

export interface QuizCfg {
  mode: SessionLog['mode']
  title: string
  questions: Question[]
  section?: Section
  /** seconds per question, or null for no timer */
  perQ: number | null
  /** a mock exam: one clock for the whole paper, and no answers until the end */
  paper?: Paper
  level?: Level
}

export interface Answer {
  q: Question
  chosen: number // -1 = ran out of time or skipped it
  correct: boolean
  ms: number
}

export interface QuizResult {
  cfg: QuizCfg
  answers: Answer[]
  bestStreak: number
}

export type View =
  | { v: 'home' }
  | { v: 'setup'; section: Section }
  | { v: 'quiz'; cfg: QuizCfg; key: number }
  | { v: 'flash' }
  | { v: 'ktype'; key: number }
  | { v: 'results'; res: QuizResult }
  | { v: 'stats' }
  | { v: 'guide' }
  | { v: 'mock' }
  | { v: 'book' }
  | { v: 'speed' }
  | { v: 'speedread'; mode: 'timed' | 'pacer'; pace: number; key: number }
  | { v: 'flashwords'; key: number }
  | { v: 'kana' }
  | { v: 'snow' }
  | { v: 'words' }
