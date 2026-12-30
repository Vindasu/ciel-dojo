import assert from 'node:assert/strict'
import { test } from 'node:test'
import { load } from './load.mjs'

const { p } = await load({ p: 'src/lib/progress.ts' })
const q = (id, more) => ({ id, kind: 'context', section: 'vocab', level: 4, choices: ['a', 'b'], answer: 0, prompt: '', ...more })

test('right answers climb the boxes, a wrong one goes back to the start', () => {
  let d = p.freshData()
  d = p.recordAnswer(d, 'x', true, 1000)
  d = p.recordAnswer(d, 'x', true, 1000)
  assert.equal(d.items.x.b, 2)
  d = p.recordAnswer(d, 'x', false, 1000)
  assert.deepEqual([d.items.x.b, d.items.x.s, d.items.x.c], [0, 3, 2])
  assert.deepEqual(d.days[p.dayKey()], { n: 3, c: 2 })
  assert.equal(p.dayStreak(d), 1)
})

test('a session keeps a passage together and can be mistakes only', () => {
  const pool = [q('a'), q('b'), q('c', { group: 'g' }), q('d', { group: 'g' })]
  const ids = p.pickSession(pool, p.freshData(), 4).map((x) => x.id)
  assert.equal(ids.length, 4)
  assert.equal(ids.indexOf('d'), ids.indexOf('c') + 1)
  const d = p.recordAnswer(p.freshData(), 'b', false, 500)
  assert.deepEqual(p.pickSession(pool, d, 10, true).map((x) => x.id), ['b'])
})

test('merging two devices loses nothing', () => {
  const a = { ...p.freshData(), items: { x: { s: 1, c: 1, b: 1, d: 0, t: 1, l: 10 } }, days: { d1: { n: 5, c: 5 } }, sessions: [{ at: 1 }], bestStreak: 3 }
  const b = { ...p.freshData(), items: { x: { s: 2, c: 1, b: 0, d: 0, t: 2, l: 20 }, y: { s: 1, c: 0, b: 0, d: 0, t: 1, l: 5 } }, days: { d1: { n: 2, c: 1 }, d2: { n: 1, c: 1 } }, sessions: [{ at: 2 }], bestStreak: 9 }
  const m = p.mergeData(a, b)
  assert.equal(m.items.x.l, 20)
  assert.ok(m.items.y)
  assert.deepEqual(m.days, { d1: { n: 5, c: 5 }, d2: { n: 1, c: 1 } })
  assert.deepEqual(m.sessions.map((s) => s.at), [1, 2])
  assert.equal(m.bestStreak, 9)
})
