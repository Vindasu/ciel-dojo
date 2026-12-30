import type { Level, Line, Question } from '../types'

// What the question files share.

export const M = (t: string): Line => ({ s: 'M', t })
export const F = (t: string): Line => ({ s: 'F', t })
export const N = (t: string): Line => ({ s: 'N', t })

/** Rotates the choices by k, so the right answer (`correct`, normally written first) isn't always choice 1. */
export function rotate(choices: string[], k: number, correct = choices[0]) {
  const n = k % choices.length
  const out = [...choices.slice(n), ...choices.slice(0, n)]
  return { choices: out, answer: out.indexOf(correct) }
}

/** Scramble ★ pieces (not just rotate them, which keeps the order guessable) with the answer at slot `target`. */
export function scramble(pieces: string[], correct: string, target: number, seed: number) {
  const PERMS = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 0, 1], [0, 3, 1, 2], [2, 3, 1, 0], [3, 0, 2, 1], [1, 2, 3, 0]]
  const out = PERMS[seed % PERMS.length].map((j) => pieces[j])
  const at = out.indexOf(correct)
  ;[out[at], out[target]] = [out[target], out[at]]
  return out
}

/** [before, pieces in the right order, which piece is on ★ (1-4), after, translation] */
export type Star = [string, string[], number, string, string]

/** A 文の組み立て question. `shown` is the pieces in the order they're offered. */
export function starQuestion(id: string, level: Level, [before, pieces, star, after, en]: Star, shown: string[]): Question {
  const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
  return {
    id, level, section: 'grammar', kind: 'composition',
    prompt: `${before} ${blanks} ${after}`,
    choices: shown, answer: shown.indexOf(pieces[star - 1]),
    explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`,
    en,
  }
}
