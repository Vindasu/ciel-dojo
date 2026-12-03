import type { Kind, Section } from './types'

// Answer key for the official N4 practice book (the 正答表 page): numbers only.
// Ciel works the questions from her own copy of the book; the app just grades and points to drills.

export interface BookPart {
  /** 問題 number */
  m: number
  jp: string
  en: string
  kind: Kind
  section: Section
  /** first question number in this 問題 */
  from: number
  /** correct choice for each question, in order */
  key: number[]
  /** number of choices (聴解 問題3・4 have 3) */
  n: 3 | 4
  /** listening: audio track numbers in the book's N4-listening.zip, one per question (例 not included) */
  tracks?: number[]
}

export interface BookPaper {
  id: 'v' | 'g' | 'l'
  jp: string
  en: string
  minutes: number
  pdf: string
  parts: BookPart[]
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

export const BOOK: BookPaper[] = [
  {
    id: 'v', jp: '言語知識（文字・語彙）', en: 'Vocabulary', minutes: 25, pdf: 'N4V',
    parts: [
      { m: 1, jp: '漢字読み', en: 'Kanji reading', kind: 'kanji-reading', section: 'vocab', from: 1, key: [1, 1, 4, 2, 2, 3, 1, 2, 4], n: 4 },
      { m: 2, jp: '表記', en: 'Orthography', kind: 'orthography', section: 'vocab', from: 10, key: [1, 4, 3, 4, 4, 1], n: 4 },
      { m: 3, jp: '文脈規定', en: 'Word in context', kind: 'context', section: 'vocab', from: 16, key: [4, 3, 2, 2, 4, 3, 1, 2, 3], n: 4 },
      { m: 4, jp: '言い換え類義', en: 'Paraphrase', kind: 'paraphrase', section: 'vocab', from: 25, key: [3, 2, 1, 3, 2], n: 4 },
      { m: 5, jp: '用法', en: 'Usage', kind: 'usage', section: 'vocab', from: 30, key: [4, 3, 4, 1, 2], n: 4 },
    ],
  },
  {
    id: 'g', jp: '言語知識（文法）・読解', en: 'Grammar · Reading', minutes: 55, pdf: 'N4G / N4R',
    parts: [
      { m: 1, jp: '文法形式の判断', en: 'Grammar form', kind: 'grammar-form', section: 'grammar', from: 1, key: [3, 4, 1, 2, 4, 2, 3, 1, 2, 4, 1, 1, 3, 4, 2], n: 4 },
      { m: 2, jp: '文の組み立て', en: 'Sentence order ★', kind: 'composition', section: 'grammar', from: 16, key: [3, 2, 4, 3, 3], n: 4 },
      { m: 3, jp: '文章の文法', en: 'Text grammar', kind: 'text-grammar', section: 'grammar', from: 21, key: [2, 3, 2, 1, 4], n: 4 },
      { m: 4, jp: '内容理解（短文）', en: 'Short passages', kind: 'reading-short', section: 'reading', from: 26, key: [4, 3, 2, 3], n: 4 },
      { m: 5, jp: '内容理解（中文）', en: 'Mid-length passage', kind: 'reading-mid', section: 'reading', from: 30, key: [2, 4, 4, 1], n: 4 },
      { m: 6, jp: '情報検索', en: 'Information search', kind: 'info-search', section: 'reading', from: 34, key: [3, 2], n: 4 },
    ],
  },
  {
    id: 'l', jp: '聴解', en: 'Listening', minutes: 35, pdf: 'N4L',
    parts: [
      { m: 1, jp: '課題理解', en: 'Task', kind: 'task', section: 'listening', from: 1, key: [1, 4, 3, 4, 3, 2, 2, 1], n: 4, tracks: range(4, 11) },
      { m: 2, jp: 'ポイント理解', en: 'Key point', kind: 'point', section: 'listening', from: 1, key: [4, 2, 3, 3, 1, 2, 3], n: 4, tracks: range(14, 20) },
      { m: 3, jp: '発話表現', en: 'What do you say?', kind: 'utterance', section: 'listening', from: 1, key: [1, 2, 1, 2, 1], n: 3, tracks: range(24, 28) },
      { m: 4, jp: '即時応答', en: 'Quick response', kind: 'response', section: 'listening', from: 1, key: [2, 3, 2, 1, 2, 3, 3, 1], n: 3, tracks: range(31, 38) },
    ],
  },
]

/** Section intros and worked examples (例) in the audio, by track number. */
export const BOOK_INTRO_TRACKS: Record<number, number[]> = { 1: [1, 2, 3], 2: [12, 13], 3: [22, 23], 4: [29, 30] }
