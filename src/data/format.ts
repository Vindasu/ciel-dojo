import type { Kind, Level, Section } from './types'

// Official structure since the December 2020 revision (unchanged through Dec 2026).
// Source: jlpt.jp "Test Sections and Test Times" + N4/N5 sample questions.

/**
 * Next sitting: the July 2027 JLPT (Ciel's N3). jlpt.jp hasn't published 2027 dates yet;
 * the July test is held on the first Sunday of July, so this is Sunday 4 July 2027.
 * Update when the official date is announced.
 */
export const EXAM_DATE = new Date('2027-07-04T09:00:00')
export const EXAM_LABEL = 'Jul 4'
export const EXAM_LONG = 'Sunday, July 4, 2027'

export const SECTION_INFO: Record<Section, { jp: string; en: string; blurb: string; icon: string }> = {
  kanji: { jp: '漢字', en: 'Kanji', blurb: 'Meanings & 音/訓 readings — Anki-style flashcards and rapid-fire drills. (On the real test kanji live inside 文字・語彙.)', icon: '字' },
  vocab: { jp: '文字・語彙', en: 'Vocabulary', blurb: 'Kanji reading, orthography, context, paraphrase, usage — exactly the 5 問題 types of the vocab paper.', icon: '語' },
  grammar: { jp: '文法', en: 'Grammar', blurb: 'Grammar form, ★ sentence building, and passage grammar — first half of paper 2.', icon: '文' },
  reading: { jp: '読解', en: 'Reading', blurb: 'Short notes, mid-length essays, and info-search (timetables, flyers) — second half of paper 2.', icon: '読' },
  listening: { jp: '聴解', en: 'Listening', blurb: 'Task, point, utterance, and quick-response — played aloud with Japanese text-to-speech.', icon: '聴' },
}

export const SECTIONS = Object.keys(SECTION_INFO) as Section[]

export const KIND_INFO: Record<Kind, { jp: string; en: string; section: Section }> = {
  'kanji-meaning': { jp: '意味', en: 'Kanji → meaning', section: 'kanji' },
  'kanji-yomi': { jp: '音訓', en: 'Kanji → readings', section: 'kanji' },
  'kanji-reading': { jp: '漢字読み', en: 'Kanji reading', section: 'vocab' },
  orthography: { jp: '表記', en: 'Orthography', section: 'vocab' },
  context: { jp: '文脈規定', en: 'Word in context', section: 'vocab' },
  paraphrase: { jp: '言い換え類義', en: 'Paraphrase', section: 'vocab' },
  usage: { jp: '用法', en: 'Usage', section: 'vocab' },
  'grammar-form': { jp: '文法形式の判断', en: 'Grammar form', section: 'grammar' },
  composition: { jp: '文の組み立て ★', en: 'Sentence building', section: 'grammar' },
  'text-grammar': { jp: '文章の文法', en: 'Passage grammar', section: 'grammar' },
  'reading-short': { jp: '内容理解（短文）', en: 'Short passages', section: 'reading' },
  'reading-mid': { jp: '内容理解（中文）', en: 'Mid passages', section: 'reading' },
  'reading-long': { jp: '内容理解（長文）', en: 'Long passage', section: 'reading' },
  'info-search': { jp: '情報検索', en: 'Information search', section: 'reading' },
  task: { jp: '課題理解', en: 'Task-based', section: 'listening' },
  point: { jp: 'ポイント理解', en: 'Key point', section: 'listening' },
  summary: { jp: '概要理解', en: 'Gist (summary)', section: 'listening' },
  utterance: { jp: '発話表現', en: 'What do you say?', section: 'listening' },
  response: { jp: '即時応答', en: 'Quick response', section: 'listening' },
}

export interface Paper {
  id: 'p1' | 'p2' | 'p3'
  jp: string
  en: string
  minutes: Record<Level, number>
  counts: Record<Level, Partial<Record<Kind, number>>>
  /** which scoring section this paper feeds */
  scoring: 'lk' | 'listen'
}

export const PAPERS: Paper[] = [
  {
    id: 'p1',
    jp: '言語知識（文字・語彙）',
    en: 'Language Knowledge — Vocabulary',
    minutes: { 3: 30, 4: 25, 5: 20 },
    counts: {
      3: { 'kanji-reading': 8, orthography: 6, context: 11, paraphrase: 5, usage: 5 },
      4: { 'kanji-reading': 7, orthography: 5, context: 8, paraphrase: 4, usage: 4 },
      5: { 'kanji-reading': 7, orthography: 5, context: 6, paraphrase: 3 },
    },
    scoring: 'lk',
  },
  {
    id: 'p2',
    jp: '言語知識（文法）・読解',
    en: 'Language Knowledge — Grammar · Reading',
    minutes: { 3: 70, 4: 55, 5: 40 },
    counts: {
      3: { 'grammar-form': 13, composition: 5, 'text-grammar': 5, 'reading-short': 4, 'reading-mid': 6, 'reading-long': 4, 'info-search': 2 },
      4: { 'grammar-form': 13, composition: 4, 'text-grammar': 4, 'reading-short': 3, 'reading-mid': 3, 'info-search': 2 },
      5: { 'grammar-form': 9, composition: 4, 'text-grammar': 4, 'reading-short': 2, 'reading-mid': 2, 'info-search': 1 },
    },
    scoring: 'lk',
  },
  {
    id: 'p3',
    jp: '聴解',
    en: 'Listening',
    minutes: { 3: 40, 4: 35, 5: 30 },
    counts: {
      3: { task: 6, point: 6, summary: 3, utterance: 4, response: 9 },
      4: { task: 8, point: 7, utterance: 5, response: 8 },
      5: { task: 7, point: 6, utterance: 5, response: 6 },
    },
    scoring: 'listen',
  },
]

/**
 * Pass lines. N5/N4: Language Knowledge + Reading are one 120-point section.
 * N3: three 60-point sections (Language Knowledge / Reading / Listening), 19 minimum each.
 */
export const PASS: Record<Level, { total: number; lk: number; listen: number; reading?: number }> = {
  3: { total: 95, lk: 19, reading: 19, listen: 19 },
  4: { total: 90, lk: 38, listen: 19 },
  5: { total: 80, lk: 38, listen: 19 },
}
