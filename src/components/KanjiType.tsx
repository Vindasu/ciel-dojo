import { useEffect, useMemo, useRef, useState } from 'react'
import { KANJI, kunParts } from '../data/kanji'
import type { KanjiEntry } from '../data/types'
import { chime, spawnCat } from '../lib/cats'
import { wordsWith } from '../lib/dict'
import { levelMatch } from '../lib/gen'
import type { UserData } from '../lib/progress'
import { hira, toKana } from '../lib/romaji'
import { speakLines } from '../lib/speech'
import type { View } from '../types'

// WaniKani-style kanji review: see the kanji, type its reading (romaji turns into
// kana as you type) or its meaning. After answering: every reading, the meaning,
// and every word in the dictionary that uses the kanji.

type Kind = 'reading' | 'meaning'
type Mode = 'both' | Kind
interface Item {
  k: KanjiEntry
  kind: Kind
}

const MODE_KEY = 'ciel.ktype.mode'
const SYN_KEY = 'ciel.ktype.syn'
const SIZE = 15

function shuffle<T>(a: T[]): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Your own accepted answers ("+ accept my answer"), per kanji and prompt. */
function loadSyn(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(SYN_KEY) || '{}')
  } catch {
    return {}
  }
}

/** Every on'yomi (as hiragana) and kun'yomi, with and without okurigana. */
export function readingsOf(k: KanjiEntry): string[] {
  const out = new Set<string>()
  for (const r of k.on.split('、')) if (r && r !== '—') out.add(hira(r.replace(/-/g, '')))
  for (const { stem, oku } of kunParts(k.kun)) {
    const s = stem.replace(/-/g, '')
    if (!s) continue
    out.add(s)
    if (oku) out.add(s + oku.replace(/-/g, ''))
  }
  return [...out]
}

const normMeaning = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/^(to|a|an|the)\s+/, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

/** The kanji's own meanings, plus those of words written with it alone (力 "strength", 強い "strong", 分かる "understand"). */
export function meaningsOf(k: KanjiEntry): string[] {
  const own = wordsWith(k.k).filter((w) => w.w[0] === k.k && /^[ぁ-ん]*$/.test(w.w.slice(1)))
  const all = [k.m, ...own.map((w) => w.m)].flatMap((m) => m.split(/[;,/]/))
  return [...new Set(all.map(normMeaning).filter(Boolean))]
}

/** Meanings forgive small typos, like WaniKani. */
function meaningOk(ans: string, accepted: string[]) {
  const a = normMeaning(ans)
  if (!a) return false
  return accepted.some((m) => {
    if (m === a || m.replace(/ /g, '') === a.replace(/ /g, '')) return true
    const tol = m.length >= 8 ? 2 : m.length >= 4 ? 1 : 0
    return lev(a, m) <= tol
  })
}

function buildSession(data: UserData, mode: Mode): Item[] {
  const now = Date.now()
  const kinds: Kind[] = mode === 'both' ? ['reading', 'meaning'] : [mode]
  const cards = KANJI.filter((k) => levelMatch(k.l, data.level))
  const w = (k: KanjiEntry) => {
    let score = 0
    for (const kind of kinds) {
      const st = data.items[`kt-${kind[0]}-${k.k}`]
      score += !st ? 3 + Math.random() : st.d <= now ? 5 + (6 - st.b) + Math.random() : Math.random() * 0.5
    }
    return score
  }
  const picked = cards
    .map((k) => ({ k, w: w(k) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, SIZE)
    .map((x) => x.k)
  // both prompts for each kanji, shuffled so the pair isn't back to back when possible
  const items = shuffle(picked.flatMap((k) => kinds.map((kind) => ({ k, kind }))))
  for (let i = 1; i < items.length; i++)
    if (items[i].k === items[i - 1].k) {
      const j = items.findIndex((x, n) => n > i && x.k !== items[i].k && (!items[n + 1] || items[n + 1].k !== items[i].k))
      if (j > 0) [items[i], items[j]] = [items[j], items[i]]
    }
  return items
}

export function KanjiType({
  data,
  go,
  onGrade,
  onDone,
}: {
  data: UserData
  go: (v: View) => void
  onGrade: (id: string, correct: boolean, ms: number, hard: boolean) => void
  onDone: (n: number, correct: number) => void
}) {
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem(MODE_KEY) as Mode) || 'both')
  const [queue, setQueue] = useState<Item[]>(() => buildSession(data, mode))
  const [i, setI] = useState(0)
  const [raw, setRaw] = useState('')
  const [verdict, setVerdict] = useState<null | 'ok' | 'ng'>(null)
  const [shake, setShake] = useState('')
  const [tally, setTally] = useState({ n: 0, c: 0 })
  const [syn, setSyn] = useState(loadSyn)
  const [missed] = useState(() => new Set<string>())
  const t0 = useRef(Date.now())
  const input = useRef<HTMLInputElement>(null)

  const item = queue[i]
  const reading = item?.kind === 'reading'
  const value = reading ? toKana(raw) : raw
  const synKey = item ? `${item.kind}|${item.k.k}` : ''
  const accepted = useMemo(() => {
    if (!item) return []
    const base = reading ? readingsOf(item.k) : meaningsOf(item.k)
    return [...base, ...(syn[synKey] ?? [])]
  }, [item, reading, syn, synKey])
  const words = useMemo(() => (item && verdict ? wordsWith(item.k.k) : []), [item, verdict])

  useEffect(() => {
    input.current?.focus()
  }, [i, verdict])

  const restart = (m: Mode) => {
    localStorage.setItem(MODE_KEY, m)
    setMode(m)
    setQueue(buildSession(data, m))
    setI(0)
    setRaw('')
    setVerdict(null)
  }

  const submit = () => {
    if (!item) return
    if (verdict) return advance()
    const ans = reading ? hira(toKana(raw, true)).trim() : raw.trim()
    if (!ans) return
    if (reading && /[a-z]/i.test(ans)) {
      setShake('Type the reading in kana (romaji turns into kana as you type)')
      return
    }
    if (!reading && /[ぁ-んァ-ン一-龯]/.test(ans)) {
      setShake('This one wants the English meaning')
      return
    }
    // WaniKani-style nudge: right kind of answer, wrong prompt
    if (reading && meaningsOf(item.k).includes(normMeaning(ans))) {
      setShake('That’s the meaning — we want the reading')
      return
    }
    setRaw(ans)
    setShake('')
    const ok = reading ? accepted.includes(ans) : meaningOk(ans, accepted)
    setVerdict(ok ? 'ok' : 'ng')
    chime(data.sound, ok)
    if (reading) void speakLines([{ s: 'N', t: ans }], 0.9)
  }

  /** Grade on leaving the card, so "+ accept my answer" can still flip a miss. */
  const advance = () => {
    if (!item || !verdict) return
    const ok = verdict === 'ok'
    const id = `kt-${item.kind[0]}-${item.k.k}`
    onGrade(id, ok, Date.now() - t0.current, false)
    const nt = { n: tally.n + 1, c: tally.c + (ok ? 1 : 0) }
    setTally(nt)
    let q = queue
    if (!ok && !missed.has(id)) {
      missed.add(id)
      const at = Math.min(q.length, i + 4)
      q = [...q.slice(0, at), item, ...q.slice(at)]
      setQueue(q)
    }
    if (nt.n % 10 === 0) spawnCat(nt.n % 20 ? 'beni' : 'shuna', 'がんばって！')
    if (i + 1 >= q.length) return onDone(nt.n, nt.c)
    setI(i + 1)
    setRaw('')
    setVerdict(null)
    t0.current = Date.now()
  }

  const acceptMine = () => {
    if (!item || verdict !== 'ng') return
    const ans = reading ? raw : normMeaning(raw)
    const next = { ...syn, [synKey]: [...(syn[synKey] ?? []), ans] }
    localStorage.setItem(SYN_KEY, JSON.stringify(next))
    setSyn(next)
    setVerdict('ok')
  }

  if (!item) return null
  const k = item.k
  const left = queue.length - i
  const pct = tally.n ? Math.round((100 * tally.c) / tally.n) : 100

  return (
    <main className="ktype">
      <header className={`kt-head ${reading ? 'r' : 'm'}`}>
        <div className="kt-bar">
          <button className="back" onClick={() => (tally.n ? onDone(tally.n, tally.c) : go({ v: 'home' }))}>
            {tally.n ? 'End ✕' : '← back'}
          </button>
          <span className="kt-stats">
            <span title="correct">👍 {pct}%</span>
            <span title="done">✔ {tally.n}</span>
            <span title="left">📥 {left}</span>
          </span>
        </div>
        <div className="kt-progress" aria-hidden>
          <i style={{ width: `${(100 * i) / queue.length}%` }} />
        </div>
        <div className="kt-kanji" data-nolookup={!verdict || undefined}>
          {k.k}
        </div>
      </header>

      <div className={`kt-prompt ${reading ? 'r' : 'm'}`}>
        Kanji <b>{reading ? 'Reading' : 'Meaning'}</b>
      </div>

      <form
        className={`kt-answer ${reading ? 'r' : 'm'} ${verdict ?? ''} ${shake ? 'shake' : ''}`}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {verdict === 'ng' ? (
          <button type="button" className="kt-side" onClick={acceptMine} title="Count my answer as right from now on" aria-label="Accept my answer">
            ＋
          </button>
        ) : (
          <span className="kt-side" />
        )}
        <input
          ref={input}
          value={value}
          onChange={(e) => {
            setShake('')
            if (verdict) return
            // keep the typed romaji (so "konn" + "i" can still become こんに); edits and kana keyboards pass through
            const v = e.target.value
            setRaw(reading && v.startsWith(value) ? raw + v.slice(value.length) : v)
          }}
          readOnly={!!verdict}
          placeholder={reading ? '答え' : 'Your response'}
          lang={reading ? 'ja' : 'en'}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label={reading ? 'reading' : 'meaning'}
        />
        <button type="submit" className="kt-side go" aria-label={verdict ? 'next' : 'submit'}>
          →
        </button>
      </form>
      {shake && <p className="kt-shake">{shake}</p>}

      {verdict && (
        <section className="kt-info">
          <div className="kt-facts">
            <p>
              <b>Meaning</b> {k.m} <span className="kt-lvl">N{k.l}</span>
            </p>
            <p>
              <b>音</b> {k.on}
            </p>
            <p>
              <b>訓</b>{' '}
              {kunParts(k.kun).length === 0
                ? '—'
                : kunParts(k.kun).map(({ stem, oku }, n) => (
                    <span key={n} className="kun">
                      {n > 0 && '、'}
                      {stem}
                      {oku && <span className="oku">{oku}</span>}
                    </span>
                  ))}
            </p>
            {verdict === 'ng' && <p className="kt-hint">＋ if your answer should count — it’ll be accepted from now on.</p>}
          </div>
          <ol className="kt-words">
            {words.map((w) => (
              <li key={w.w} onClick={() => void speakLines([{ s: 'N', t: w.r }], 0.9)}>
                <span className={`kt-wl l${w.l}`}>{w.l === 3 ? '' : `N${w.l}`}</span>
                <span className="kt-ww">
                  {[...w.w].map((ch, n) => (
                    <span key={n} className={ch === k.k ? 'hit' : undefined}>
                      {ch}
                    </span>
                  ))}
                </span>
                <span className="kt-wr">
                  <span className="kt-wkana">{w.r}</span>
                  <span className="kt-wm">{w.m}</span>
                </span>
              </li>
            ))}
            {words.length === 0 && <li className="kt-none">No words with {k.k} in the dictionary yet.</li>}
          </ol>
        </section>
      )}

      <div className="kt-modes" role="radiogroup" aria-label="what to quiz">
        {(['both', 'reading', 'meaning'] as Mode[]).map((m) => (
          <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => restart(m)}>
            {m === 'both' ? 'Reading + meaning' : m === 'reading' ? 'Reading only' : 'Meaning only'}
          </button>
        ))}
      </div>
      <p className="fine center">Type romaji — it turns into kana. Enter to check, Enter again for the next one. Tap a word to hear it.</p>
    </main>
  )
}
