import { readJSON } from './storage'

interface Best {
  /** best score out of 20, per script and quiz mode */
  quiz?: Record<string, number>
  /** best hiragana speed read, in characters per minute */
  cpm?: number
}
const KEY = 'ciel.kana'

export const loadBest = () => readJSON<Best>(KEY, {})
export const saveBest = (b: Best) => localStorage.setItem(KEY, JSON.stringify(b))
