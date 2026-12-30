import assert from 'node:assert/strict'
import { test } from 'node:test'
import { load } from './load.mjs'

const { bank, mock, sentences, format, dict, romaji } = await load({
  bank: 'src/lib/questions/bank.ts',
  mock: 'src/lib/questions/mock.ts',
  sentences: 'src/lib/questions/sentences.ts',
  format: 'src/data/format.ts',
  dict: 'src/lib/japanese/dict.ts',
  romaji: 'src/lib/japanese/romaji.ts',
})
const all = bank.allQuestions()

test('every question can be answered, and no id is used twice', () => {
  assert.ok(all.length > 4000)
  assert.equal(new Set(all.map((q) => q.id)).size, all.length)
  for (const q of all) {
    assert.ok(q.choices.length >= 3, q.id)
    assert.ok(q.choices[q.answer], q.id)
    assert.equal(new Set(q.choices).size, q.choices.length, q.id)
  }
})

// Progress is saved under these ids. Renaming one would wipe what someone has learned.
test('question ids keep the shape people have progress saved under', () => {
  const ids = new Set(all.map((q) => q.id))
  for (const id of ['kr-学校', 'or-学校', 'km-水', 'ky-水', 'gf-0', 'gc-0', 'gt-0-0', 'vc-0', 'vp-0', 'vu-0', 'r-0-0', 'l-0', 'gf2-0', 'n5f-0', 'rb-0-0', 'lb-0', 'n3gf-0', 'n3gp-0', 'n3vc-0', 'n3r-0-0', 'n3l-0'])
    assert.ok(ids.has(id), id)
})

test('levels and sections filter the bank', () => {
  assert.ok(bank.questionsFor('N3', 'reading').every((q) => q.level === 3 && q.section === 'reading'))
  assert.equal(bank.questionsFor('N4+N5').length, bank.questionsFor('N4').length + bank.questionsFor('N5').length)
})

test('mock papers have at least the official number of items', () => {
  for (const level of [5, 4, 3])
    for (const paper of format.PAPERS) {
      const got = mock.buildPaper(paper, level)
      for (const [kind, n] of Object.entries(paper.counts[level])) assert.ok(got.filter((q) => q.kind === kind).length >= n, `N${level} ${paper.id} ${kind}`)
    }
})

test('the dictionary finds conjugated words, counters and kana', () => {
  const words = (s) => dict.tokenize(s).filter((x) => x.word).map((x) => x.word.w)
  assert.deepEqual(words('学校で手紙を書きました'), ['学校', '手紙', '書く'])
  assert.equal(dict.tokenize('三人')[0].reading, 'さんにん')
  assert.equal(dict.lookupAt('友だちがたべました', 4).word.w, '食べる')
  assert.deepEqual(dict.rubyParts('食べ', 'たべ'), [['食', 'た'], ['べ', '']])
})

test('example sentences use the word and never fill in the blank on screen', () => {
  const w = dict.tokenize('学校')[0].word
  const [ex] = sentences.exampleSentences(w)
  assert.match(ex.word, /学校/)
  const again = sentences.exampleSentences(w, 2, ex.before + ex.word + ex.after)
  assert.ok(again.every((e) => e.before !== ex.before || e.after !== ex.after))
})

test('romaji turns into kana while typing', () => {
  assert.equal(romaji.toKana('konnichiha'), 'こんにちは')
  assert.equal(romaji.toKana('gakkou'), 'がっこう')
  assert.equal(romaji.toKana('hon'), 'ほn')
  assert.equal(romaji.toKana('hon', true), 'ほん')
})
