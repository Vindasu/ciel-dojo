import { readJSON } from './storage'

interface Best {
  /** best score out of 20, for each script and mode */
  quiz?: Record<string, number>
  /** best hiragana speed, in characters a minute */
  cpm?: number
}
const KEY = 'ciel.kana'

export const loadBest = () => readJSON<Best>(KEY, {})
export const saveBest = (b: Best) => localStorage.setItem(KEY, JSON.stringify(b))
