import type { Kind, Level, LevelPick, Question, Section } from '../data/types'

interface ItemStat {
  /** times seen */ s: number
  /** times correct */ c: number
  /** Leitner box, 0-6. Higher means you see it less. */ b: number
  /** when it's due */ d: number
  /** total ms spent answering, right or wrong */ t: number
  /** last seen */ l: number
}

export interface SessionLog {
  at: number
  mode: 'drill' | 'flash' | 'mock' | 'review' | 'mix'
  section?: Section
  n: number
  correct: number
  ms: number
  bestStreak: number
}

interface MockLog {
  at: number
  level: Level
  paper: 'p1' | 'p2' | 'p3'
  correct: number
  total: number
  /** [right, total] for each question type */
  byKind: Partial<Record<Kind, [number, number]>>
}

type JpFont = 'textbook' | 'print' | 'gothic'

export interface SpeedLog {
  at: number
  mode: 'timed' | 'pacer' | 'flash'
  /** which passage (timed and pacer) */
  pid?: string
  level: Level
  /** characters a minute (timed and pacer) */
  cpm?: number
  /** how fast the pacer was set */
  pace?: number
  correct: number
  total: number
  /** how long the last word was up, in ms (word flash) */
  flashMs?: number
}

export interface UserData {
  v: 1
  level: LevelPick
  sound: boolean
  speechRate: number
  /** textbook 教科書体 has the clearest strokes, print 明朝 is what the test uses */
  jpFont?: JpFont
  /** dark unless they changed it */
  theme?: 'dark' | 'light'
  /** past speed drills */
  speed?: SpeedLog[]
  /** how long a flashed word stays up, in ms. It adjusts to how they're doing. */
  flashMs?: number
  items: Record<string, ItemStat>
  sessions: SessionLog[]
  days: Record<string, { n: number; c: number }>
  mocks: MockLog[]
  bestStreak: number
}

export const freshData = (): UserData => ({
  v: 1,
  level: 'N4',
  sound: true,
  speechRate: 0.9,
  items: {},
  sessions: [],
  days: {},
  mocks: [],
  bestStreak: 0,
})

// how long until each box comes back, in ms
const MIN = 60_000
const DAY = 24 * 60 * MIN
const INTERVALS = [MIN, 10 * MIN, 8 * 60 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY]

export const dayKey = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Records one answer. Gives back new data instead of changing the old. */
export function recordAnswer(data: UserData, id: string, correct: boolean, ms: number, hard = false): UserData {
  const now = Date.now()
  const prev = data.items[id] ?? { s: 0, c: 0, b: 0, d: 0, t: 0, l: 0 }
  let b = prev.b
  if (!correct) b = 0
  else if (hard) b = Math.max(1, b) // right, but slow or hard: don't move it up much
  else b = Math.min(6, b + 1)
  const item: ItemStat = { s: prev.s + 1, c: prev.c + (correct ? 1 : 0), b, d: now + INTERVALS[b], t: prev.t + ms, l: now }
  const dk = dayKey(now)
  const day = data.days[dk] ?? { n: 0, c: 0 }
  return {
    ...data,
    items: { ...data.items, [id]: item },
    days: { ...data.days, [dk]: { n: day.n + 1, c: day.c + (correct ? 1 : 0) } },
  }
}

/** Questions about the same word or kanji share a key. */
const baseKey = (q: Question) => q.id.replace(/^(km|ky)-/, 'k-').replace(/^(kr|or)-/, 'w-')

/** Answered before, and still in the bottom two boxes. */
export function isMistake(q: Question, data: UserData) {
  const st = data.items[q.id]
  return !!st && st.s > 0 && st.b <= 1
}

/** Picks the questions for a session: due and shaky ones first, then new ones, then the rest. Passages stay together. */
export function pickSession(pool: Question[], data: UserData, n: number, onlyMistakes = false): Question[] {
  const now = Date.now()
  let candidates = pool
  if (onlyMistakes) candidates = pool.filter((q) => isMistake(q, data))
  // one question stands in for its whole passage
  const groups = new Map<string, Question[]>()
  const units: Question[][] = []
  for (const q of candidates) {
    if (q.group) {
      if (!groups.has(q.group)) {
        groups.set(q.group, [])
        units.push(groups.get(q.group)!)
      }
      groups.get(q.group)!.push(q)
    } else units.push([q])
  }
  const weight = (u: Question[]) => {
    let w = 0
    for (const q of u) {
      const st = data.items[q.id]
      if (!st) w += 3 // new
      else if (st.d <= now) w += 4 + (6 - st.b) * 1.5 // due, and shaky ones count for more
      else w += 0.25 / (st.b + 1)
    }
    return (w / u.length) * (0.6 + Math.random() * 0.8)
  }
  const ranked = units.map((u) => ({ u, w: weight(u) })).sort((a, b) => b.w - a.w)
  // Mix it up. Only one question per word or kanji (kr-学校 and or-学校 are the same word),
  // and don't let one question type take over.
  const kinds = new Set(candidates.map((q) => q.kind))
  const cap = kinds.size > 1 ? Math.max(3, Math.ceil(n * 0.4)) : Infinity
  const perKind = new Map<string, number>()
  const seen = new Set<string>()
  const out: Question[] = []
  const skipped: Question[][] = []
  for (const { u } of ranked) {
    if (out.length >= n) break
    const key = baseKey(u[0])
    if (seen.has(key) || (perKind.get(u[0].kind) ?? 0) >= cap) {
      skipped.push(u)
      continue
    }
    seen.add(key)
    perKind.set(u[0].kind, (perKind.get(u[0].kind) ?? 0) + u.length)
    out.push(...u)
  }
  // not enough? put back what we held out
  for (const u of skipped) {
    if (out.length >= n) break
    if (seen.has(baseKey(u[0]))) continue
    seen.add(baseKey(u[0]))
    out.push(...u)
  }
  return out
}

export function dueCount(pool: Question[], data: UserData) {
  const now = Date.now()
  return pool.filter((q) => {
    const st = data.items[q.id]
    return st && st.d <= now
  }).length
}

export function accuracy(pool: Question[], data: UserData) {
  let s = 0
  let c = 0
  for (const q of pool) {
    const st = data.items[q.id]
    if (st) {
      s += st.s
      c += st.c
    }
  }
  return { seen: s, correct: c, pct: s ? c / s : 0 }
}

export function mastered(pool: Question[], data: UserData) {
  return pool.filter((q) => (data.items[q.id]?.b ?? 0) >= 4).length
}

export function dayStreak(data: UserData) {
  let streak = 0
  const d = new Date()
  // if there's nothing today yet, the streak still counts from yesterday
  if (!data.days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1)
  while (data.days[dayKey(d.getTime())]) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

/**
 * Puts two devices' progress together without losing anything:
 * - each card keeps whichever answer is newer
 * - each day keeps the bigger count, since a day is usually studied on one device
 * - sessions and mock exams from both are kept
 * - settings come from `local`, this device
 */
export function mergeData(local: UserData, remote: UserData): UserData {
  const items: Record<string, ItemStat> = { ...remote.items }
  for (const [id, it] of Object.entries(local.items)) {
    const r = items[id]
    if (!r || it.l > r.l || (it.l === r.l && it.s > r.s)) items[id] = it
  }
  const days: UserData['days'] = { ...remote.days }
  for (const [k, d] of Object.entries(local.days)) {
    const r = days[k]
    days[k] = !r ? d : d.n >= r.n ? d : r
  }
  const byAt = <T extends { at: number }>(a: T[], b: T[]) => {
    const m = new Map<number, T>()
    for (const x of [...b, ...a]) m.set(x.at, x)
    return [...m.values()].sort((x, y) => x.at - y.at)
  }
  return {
    ...remote,
    ...local,
    items,
    days,
    sessions: byAt(local.sessions, remote.sessions).slice(-500),
    mocks: byAt(local.mocks, remote.mocks),
    speed: byAt(local.speed ?? [], remote.speed ?? []).slice(-400),
    flashMs: local.flashMs ?? remote.flashMs,
    bestStreak: Math.max(local.bestStreak, remote.bestStreak),
  }
}
