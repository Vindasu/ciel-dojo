export type Level = 5 | 4 | 3
export type LevelPick = 'N5' | 'N4' | 'N4+N5' | 'N3'

/** The four test chunks, mirroring the official JLPT N4/N5 sections. */
export type Section = 'kanji' | 'vocab' | 'grammar' | 'reading' | 'listening'

/** Official 問題 (mondai) types, plus the app's own kanji drill kinds. */
export type Kind =
  // 言語知識（文字・語彙）
  | 'kanji-reading' // 漢字読み
  | 'orthography' // 表記
  | 'context' // 文脈規定
  | 'paraphrase' // 言い換え類義
  | 'usage' // 用法
  // 言語知識（文法）
  | 'grammar-form' // 文の文法1（文法形式の判断）
  | 'composition' // 文の文法2（文の組み立て ★）
  | 'text-grammar' // 文章の文法
  // 読解
  | 'reading-short' // 内容理解（短文）
  | 'reading-mid' // 内容理解（中文）
  | 'reading-long' // 内容理解（長文） — N3+
  | 'info-search' // 情報検索
  // 聴解
  | 'task' // 課題理解
  | 'point' // ポイント理解
  | 'summary' // 概要理解 — N3+
  | 'utterance' // 発話表現
  | 'response' // 即時応答
  // App drills
  | 'kanji-meaning'
  | 'kanji-yomi'

/** One spoken line in a listening script. */
export interface Line {
  /** 'M' male, 'F' female, 'N' narrator */
  s: 'M' | 'F' | 'N'
  t: string
}

export interface Question {
  id: string
  level: Level
  section: Section
  kind: Kind
  /** Prompt text. [[x]] renders underlined, （　） is a blank. */
  prompt: string
  /** Optional passage shown above the prompt (reading / text grammar). */
  passage?: string
  passageTitle?: string
  /** Shared group key (several questions on one passage). */
  group?: string
  /** Listening: lines spoken before the choices. */
  audio?: Line[]
  /** Listening: when true, the choices are spoken, not printed (発話表現/即時応答). */
  spokenChoices?: boolean
  choices: string[]
  answer: number
  explain?: string
  /** English translation of the (completed) sentence, for the review. */
  en?: string
  /** Why specific wrong choices don't fit (choice text → reason). */
  why?: Record<string, string>
  /** Shown big in the card (kanji drills). */
  display?: string
}

export interface VocabEntry {
  /** written form */
  w: string
  /** reading in hiragana / katakana */
  r: string
  /** English meaning */
  m: string
  l: Level
}

export interface KanjiEntry {
  k: string
  on: string
  kun: string
  m: string
  l: Level
}
