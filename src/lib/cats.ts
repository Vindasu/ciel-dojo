// The royal felines from name-day-quest.html — same sprite rows, palette, 2-frame bob
// (150 ms), walk-across animation and triangle-wave meow.
//   Shuna-chan   — the tortie-point Siamese
//   Benimaru-kun — the brown floof

export type CatName = 'shuna' | 'beni'

const PAL: Record<string, string> = {
  P: '#3b2418', R: '#c8693f', C: '#f3e6cc', B: '#5fb0ee', b: '#8a5c34', N: '#55361d', A: '#f3d38a',
}
export const SHUNA = ['.P.P........', '.PPP........', 'PBPBP......P', 'PRPPP......P', '.CCCCCCCCCP.', '.CCCRCCCCC..', '.PP.P..P.PP.', '.P..P..P..P.']
export const BENI = ['.b.b........', 'bbbbb.......', 'bAbAb.....b.', 'bbbbbb....b.', '.bNbNbNbNbb.', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '.bb.b..b.bb.', 'b.b..b..b.b.']

export const rowsFor = (c: CatName) => (c === 'shuna' ? SHUNA : BENI)

export function drawSprite(c: CanvasRenderingContext2D, rows: string[], x: number, y: number) {
  for (let r = 0; r < rows.length; r++)
    for (let i = 0; i < rows[r].length; i++) {
      const ch = rows[r][i]
      if (ch === '.') continue
      c.fillStyle = PAL[ch]
      c.fillRect(Math.round(x + i), Math.round(y + r), 1, 1)
    }
}

let actx: AudioContext | null = null
function ctx() {
  actx = actx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (actx.state === 'suspended') actx.resume()
  return actx
}
/** iOS keeps Web Audio suspended until a tap; resume it on the first one. */
export function unlockAudioOnFirstTap() {
  document.addEventListener('pointerdown', () => { try { ctx() } catch { /* no audio */ } }, { once: true, capture: true })
}
export function meow(on: boolean) {
  if (!on) return
  try {
    ctx()
    const o = actx!.createOscillator()
    const g = actx!.createGain()
    const t = actx!.currentTime
    o.type = 'triangle'
    o.frequency.setValueAtTime(620, t)
    o.frequency.linearRampToValueAtTime(1080, t + 0.13)
    o.frequency.linearRampToValueAtTime(520, t + 0.45)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.09, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    o.connect(g).connect(actx!.destination)
    o.start(t)
    o.stop(t + 0.55)
  } catch {
    /* audio blocked */
  }
}

/** Soft two-note chirp for a correct answer. */
export function chime(on: boolean, good: boolean) {
  if (!on) return
  try {
    ctx()
    const t = actx!.currentTime
    const notes = good ? [880, 1320] : [330, 262]
    notes.forEach((f, i) => {
      const o = actx!.createOscillator()
      const g = actx!.createGain()
      o.type = 'square'
      o.frequency.setValueAtTime(f, t + i * 0.08)
      g.gain.setValueAtTime(0, t + i * 0.08)
      g.gain.linearRampToValueAtTime(0.035, t + i * 0.08 + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.12)
      o.connect(g).connect(actx!.destination)
      o.start(t + i * 0.08)
      o.stop(t + i * 0.08 + 0.14)
    })
  } catch {
    /* audio blocked */
  }
}

export const MEOWS: Record<CatName, string[]> = {
  shuna: ['にゃ〜', 'mrrrrp?', 'すごい！', '*judges thee*', 'がんばって！', 'feed me, peasant', 'i am the queen here', 'えらい！'],
  beni: ['にゃん！', 'mrow!', '*flops dramatically*', 'pets. now.', '*zoomies*', 'snack?', 'じょうず！', 'ごうかく！'],
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

let catCount = 0
interface RunOpts {
  /** ms to cross the screen */ dur?: number
  hop?: boolean
  scale?: number
  fromLeft?: boolean
  /** px from the bottom */ bottom?: number
}
/** A cat strolls (or sprints / hops) across the screen, sometimes with a speech bubble. */
export function spawnCat(type: CatName, bubbleText?: string, opts: RunOpts = {}) {
  if (catCount >= 40) return
  catCount++
  const rows = rowsFor(type)
  const h = rows.length + 1
  const scale = opts.scale ?? [3, 4, 4, 5][(Math.random() * 4) | 0]
  const el = document.createElement('div')
  el.className = 'walker'
  const bottom = opts.bottom ?? (10 + Math.random() * Math.min(160, innerHeight * 0.22)) | 0
  el.style.bottom = `calc(${bottom}px + env(safe-area-inset-bottom, 0px))`
  el.style.zIndex = String(45 + scale)
  const cv = document.createElement('canvas')
  cv.width = 14
  cv.height = h
  cv.style.width = 14 * scale + 'px'
  cv.style.height = h * scale + 'px'
  el.appendChild(cv)
  const text = bubbleText ?? (Math.random() < 0.45 ? MEOWS[type][(Math.random() * MEOWS[type].length) | 0] : '')
  if (text) {
    const bb = document.createElement('span')
    bb.className = 'bubble'
    bb.textContent = text
    el.appendChild(bb)
  }
  document.body.appendChild(el)
  const c = cv.getContext('2d')!
  c.imageSmoothingEnabled = false
  const fromLeft = opts.fromLeft ?? Math.random() < 0.35
  const t0 = performance.now()
  const dur = reduced() ? 2200 : (opts.dur ?? rnd(3200, 7000))
  const span = innerWidth + 20 + 14 * scale
  const hop = opts.hop ?? rnd(0, 1) < 0.3
  const ph = rnd(0, 6)
  // running cats move their legs faster
  const frameMs = dur < 2600 ? 80 : 150
  if (fromLeft) cv.style.transform = 'scaleX(-1)'
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur)
    const x = fromLeft ? -14 * scale - 10 + k * span : innerWidth + 10 - k * span
    const y = hop ? -Math.abs(Math.sin(t / (frameMs * 1.2) + ph)) * (scale * 4) : 0
    el.style.transform = `translate(${x}px,${y}px)`
    c.clearRect(0, 0, 14, h)
    drawSprite(c, rows, 1, Math.floor(t / frameMs) % 2)
    if (k < 1) requestAnimationFrame(step)
    else {
      el.remove()
      catCount--
    }
  }
  requestAnimationFrame(step)
}

/** Parade: several cats, alternating, for celebrations. */
export function catParade(n = 6) {
  for (let i = 0; i < n; i++) setTimeout(() => spawnCat(i % 2 ? 'beni' : 'shuna'), i * 260)
}

const VICTORY_SHOUTS: Record<CatName, string[]> = {
  shuna: ['やったー！', 'Shuna-chan wins!', 'ごうかく！', 'えらい！', 'かんぺき〜'],
  beni: ['にゃっほー！', 'Benimaru-kun zoomies!', 'すごい！', 'ばんざい！', 'victory snacks?'],
}
/** Victory lap: Shuna-chan and Benimaru-kun sprint and bounce across the whole screen, both directions. */
export function victoryRun(waves = 3) {
  const lanes = [0.08, 0.3, 0.52, 0.74]
  let i = 0
  for (let w = 0; w < waves; w++) {
    for (const lane of lanes) {
      const type: CatName = i % 2 ? 'beni' : 'shuna'
      const fromLeft = (w + lanes.indexOf(lane)) % 2 === 0
      const shout = Math.random() < 0.5 ? VICTORY_SHOUTS[type][(Math.random() * VICTORY_SHOUTS[type].length) | 0] : ''
      setTimeout(
        () => spawnCat(type, shout, { dur: rnd(1500, 2400), hop: true, scale: [4, 5, 6][(Math.random() * 3) | 0], fromLeft, bottom: (innerHeight * lane) | 0 }),
        w * 650 + lanes.indexOf(lane) * 140 + Math.random() * 120,
      )
      i++
    }
  }
}

// ---------- named lines for feedback & results ----------
export const CAT_NAME: Record<CatName, string> = { shuna: 'Shuna-chan', beni: 'Benimaru-kun' }

const LINES = {
  correct: {
    shuna: ['せいかい！ Naturally.', 'Hmph. Acceptable. ...Very good.', 'You may pet me now.', 'すごい！ I knew you could.', 'As expected of my human.'],
    beni: ['YES! にゃん！', '*happy zoomies*', 'You did it!! Snack?', 'じょうず！ So smart!', '*headbutts you proudly*'],
  },
  wrong: {
    shuna: ['Mrrp. Look again.', 'Even queens slip. Try once more.', 'だいじょうぶ. We review it soon.', '*slow blink of encouragement*'],
    beni: ['Aww. It’s okay!', '*flops on your notes* again!', 'ドンマイ！ Next one!', 'Benimaru-kun believes in you!'],
  },
  timeout: {
    shuna: ['じかん！ Faster, human.', 'Time’s up — I was napping too.'],
    beni: ['Too slow! Like me after dinner.', 'じかん切れ… next!'],
  },
  great: {
    shuna: ['Shuna-chan is extremely proud. Do not tell anyone.', 'You are ready, my human. ごうかく間違いなし！'],
    beni: ['Benimaru-kun is doing victory zoomies!!', 'BEST HUMAN. Treats for everyone!'],
  },
  good: {
    shuna: ['Good work. A little more polish.', 'Shuna-chan approves. Mostly.'],
    beni: ['So close to perfect! Again?', 'Benimaru-kun says: one more round!'],
  },
  low: {
    shuna: ['We study the misses together. Look below.', 'Shuna-chan will guard your mistakes list.'],
    beni: ['It’s okay!! Every cat falls off the couch.', 'Benimaru-kun brought you a toy. Try again?'],
  },
}
export type LineKind = keyof typeof LINES
export function catLine(kind: LineKind, type: CatName) {
  const l = LINES[kind][type]
  return l[(Math.random() * l.length) | 0]
}
