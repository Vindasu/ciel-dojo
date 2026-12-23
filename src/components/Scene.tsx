import { useEffect, useRef } from 'react'

// The view behind the dojo, drawn as pixel art on a small canvas that CSS scales up:
// Mt. Fuji over a lake, a torii, a pagoda, cherry trees swaying on the bank and wisteria
// hanging from the top corners. Dusk in dark mode, dawn in light mode; the sky itself is
// the CSS gradient (--sky) showing through. Everything is generated here, no image files.

type Rng = () => number
type Sprite = HTMLCanvasElement
type Pal = {
  disc: string; halo: string; cloud: string[]
  fuji: string[]; snow: string[]; range: string[]
  lake: string[]; glint: string; bank: string[]
  bark: string[]; sakura: string[]; far: string[]; wisteria: string[]; leaf: string[]
  torii: string[]; roof: string[]; wall: string[]; lamp: string
}

const DUSK: Pal = {
  disc: '#fbe6d8', halo: 'rgba(255, 214, 214, 0.10)', cloud: ['#4a3a80', '#5d4590', '#76539c'],
  fuji: ['#4a4a98', '#403e88', '#343174'], snow: ['#b9b4e2', '#9490c8', '#746fae'], range: ['#2e2763', '#271f55'],
  lake: ['#33296c', '#3b2c6f', '#4a3173', '#5a3874'], glint: '#a56b98', bank: ['#3a3568', '#2a2553', '#1e1a42'],
  bark: ['#6b4560', '#4b2f4c', '#301f3a'], sakura: ['#6d3a6e', '#96508a', '#c06f9f', '#e098ba', '#f7c6d8'],
  far: ['#573468', '#74427a', '#92558a', '#b06d9b'], wisteria: ['#3f2d7c', '#5b43a4', '#7c61ca', '#a48ae6', '#d3c2fb'],
  leaf: ['#25395a', '#33506a', '#4c7079'], torii: ['#c8506a', '#8f3458', '#4a2348'],
  roof: ['#7468b4', '#544a94', '#372f6c'], wall: ['#a45670', '#743c60'], lamp: '#ffd590',
}
const DAWN: Pal = {
  disc: '#fffdf4', halo: 'rgba(255, 246, 214, 0.35)', cloud: ['#f3ecff', '#fbf5ff', '#ffffff'],
  fuji: ['#aebdea', '#a0afe0', '#93a1d6'], snow: ['#ffffff', '#eef2ff', '#d8e0fa'], range: ['#c4bfe8', '#b3b2de'],
  lake: ['#bfd3f7', '#c9d8f8', '#d8dcf8', '#e8def5'], glint: '#ffffff', bank: ['#b8dcb4', '#9ccaa2', '#83b592'],
  bark: ['#a77d78', '#87605f', '#6a4a50'], sakura: ['#d884a8', '#e8a0bd', '#f4bad0', '#fbd3e1', '#fff1f6'],
  far: ['#e0a6c4', '#ebbbd2', '#f4cfdf', '#fbe3ec'], wisteria: ['#8168c8', '#9c84da', '#b6a1ea', '#d0c0f6', '#ede6ff'],
  leaf: ['#79ad84', '#93c299', '#b2d8ae'], torii: ['#e8705f', '#c4524f', '#8c4550'],
  roof: ['#8088b8', '#666da0', '#525788'], wall: ['#f6e3dc', '#e0a898'], lamp: '#ffc875',
}

function rngOf(seed: number): Rng {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function sprite(w: number, h: number): [Sprite, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return [c, c.getContext('2d')!]
}

const px = (g: CanvasRenderingContext2D, col: string, x: number, y: number, w = 1, h = 1) => {
  g.fillStyle = col
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

/** Filled disc made of whole pixels. */
function disc(g: CanvasRenderingContext2D, col: string, cx: number, cy: number, r: number) {
  for (let y = -Math.ceil(r); y <= r; y++) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)))
    if (r * r >= y * y) px(g, col, cx - half, cy + y, half * 2 + 1, 1)
  }
}

/** A clump of blossom: many small puffs, dark ones underneath, lit ones towards the top left. */
function clump(rx: number, ry: number, pal: string[], rnd: Rng): Sprite {
  const pad = 4
  const [c, g] = sprite(rx * 2 + pad * 2, ry * 2 + pad * 2)
  const puffs = Array.from({ length: Math.round(rx * ry * 0.75) + 8 }, () => {
    const a = rnd() * Math.PI * 2
    const d = Math.sqrt(rnd())
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    return { x, y, lit: -y * 0.62 - x * 0.28 + (rnd() - 0.5) * 0.55 }
  }).sort((a, b) => a.lit - b.lit)
  for (const p of puffs) {
    const tone = Math.max(0, Math.min(pal.length - 1, Math.floor(((p.lit + 0.85) / 1.7) * pal.length)))
    const x = Math.round(pad + rx + p.x * rx)
    const y = Math.round(pad + ry + p.y * ry)
    // a five-petal-ish plus shape
    px(g, pal[tone], x - 1, y, 3, 1)
    px(g, pal[tone], x, y - 1, 1, 3)
    if (rnd() < 0.4) px(g, pal[tone], x + 1, y + 1)
  }
  return c
}

type Swayer = { s: Sprite; x: number; y: number; amp: number; ph: number }
type Raceme = { s: Sprite; x: number; y: number; amp: number; ph: number }

/** Trunk and boughs go on the still layer; the blossom clumps are returned so they can sway. */
function tree(g: CanvasRenderingContext2D, x: number, base: number, h: number, dir: number, p: Pal, pal: string[], rnd: Rng): Swayer[] {
  const limb = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, r0: number, r1: number) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6)
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const u = 1 - t
      const lx = u * u * x0 + 2 * u * t * cx + t * t * x1
      const ly = u * u * y0 + 2 * u * t * cy + t * t * y1
      const w = Math.max(1, Math.round((r0 * u + r1 * t) * 2))
      px(g, p.bark[1], lx - w / 2, ly, w, 1)
      if (w > 2) {
        px(g, p.bark[0], lx - w / 2, ly, Math.max(1, w * 0.25), 1)
        px(g, p.bark[2], lx + w / 2 - Math.max(1, w * 0.3), ly, Math.max(1, w * 0.3), 1)
      }
    }
  }
  const X = (f: number) => x + dir * f * h
  const Y = (f: number) => base - f * h
  const r = Math.max(1, h * 0.045)
  limb(X(0), Y(0), X(-0.05), Y(0.25), X(0.06), Y(0.48), r * 1.35, r * 0.8)
  limb(X(0.05), Y(0.42), X(0.2), Y(0.55), X(0.48), Y(0.6), r * 0.7, r * 0.25)
  limb(X(0.04), Y(0.4), X(-0.12), Y(0.55), X(-0.36), Y(0.62), r * 0.7, r * 0.25)
  limb(X(0.06), Y(0.47), X(0.1), Y(0.62), X(0.06), Y(0.85), r * 0.7, r * 0.2)
  // roots
  px(g, p.bark[2], x - r * 2, base - 1, r * 4, 1)
  // [x, y, rx, ry] in tree heights, back to front
  const crown = [
    [-0.12, 0.8, 0.26, 0.15], [0.24, 0.78, 0.26, 0.15], [0.05, 0.9, 0.24, 0.12],
    [-0.42, 0.62, 0.21, 0.11], [0.54, 0.6, 0.22, 0.11], [-0.24, 0.7, 0.2, 0.11],
    [0.36, 0.67, 0.2, 0.11], [0.06, 0.74, 0.21, 0.12], [-0.52, 0.52, 0.12, 0.07], [0.66, 0.5, 0.13, 0.07],
  ]
  return crown.map(([cx, cy, rx, ry]) => {
    const s = clump(Math.max(2, rx * h), Math.max(2, ry * h), pal, rnd)
    // outer and higher clumps move more; neighbours are nearly in step, like a gust crossing the tree
    return { s, x: Math.round(X(cx) - s.width / 2), y: Math.round(Y(cy) - s.height / 2), amp: h * (0.008 + Math.abs(cx) * 0.02 + cy * 0.006), ph: X(cx) * 0.035 }
  })
}

/** One hanging wisteria flower: wide and pale-tipped at the top, tapering to a point. */
function raceme(len: number, wide: number, pal: string[], rnd: Rng): Sprite {
  const [c, g] = sprite(wide * 2 + 3, len + 2)
  const mid = wide + 1
  px(g, pal[0], mid, 0, 1, len)
  for (let y = 1; y < len; y++) {
    const t = y / len
    const half = wide * Math.min(1, t * 5) * (1 - t * 0.85)
    for (let k = 0; k < 3; k++) {
      const dx = Math.round((rnd() * 2 - 1) * half)
      const lit = 0.5 - dx / (wide * 3) + (rnd() - 0.5) * 0.5 - t * 0.2
      const tone = Math.max(0, Math.min(pal.length - 1, Math.floor(lit * pal.length)))
      px(g, pal[tone], mid + dx, y, rnd() < 0.45 ? 2 : 1, 1)
    }
  }
  return c
}

function paint(W: number, H: number, light: boolean, margin: number) {
  const p = light ? DAWN : DUSK
  const rnd = rngOf(20270704)
  const horizon = Math.round(H * 0.7)
  const shore = Math.round(H * 0.87)
  const [back, g] = sprite(W, H)
  const sway: Swayer[] = []

  // moon / morning sun, with two stepped halos
  const mx = Math.round(W * 0.865)
  const my = Math.round(H * 0.33)
  const mr = Math.max(6, Math.min(15, Math.round(W * 0.026)))
  disc(g, p.halo, mx, my, mr * 2.3)
  disc(g, p.halo, mx, my, mr * 1.6)
  disc(g, p.disc, mx, my, mr)

  // Fuji: concave slopes, broken snow line
  const fx = Math.round(W * (W < 220 ? 0.4 : 0.2))
  const fh = Math.round(Math.min(H * 0.36, W * 0.2 + 22))
  const fw = fh * 2.1
  const peak = horizon - fh
  for (let x = Math.floor(fx - fw); x <= fx + fw; x++) {
    const d = Math.min(1, Math.abs(x - fx) / fw)
    const top = horizon - Math.round(fh * Math.min(0.98 - ((x * 3) % 4) * 0.006, Math.pow(1 - d, 1.9) * 1.04))
    const line = horizon - fh * 0.66 + (((x * 7) % 5) - 2) * fh * 0.02 + (Math.floor(x / 4) % 2 ? fh * 0.06 : -fh * 0.02)
    for (let y = top; y < horizon; y++) {
      // light from the left; the ridge between the sides wanders, and gullies fan out from the summit
      const ridgeX = fx + (y - peak) * 0.16 + (Math.floor((y - peak) / 5) % 3) * 2 - 2
      const fan = Math.abs(((x - fx) / (y - peak + fh * 0.12)) * 7 + 40) % 2
      const shade = x > ridgeX ? 2 : fan < 0.55 ? 1 : 0
      px(g, (y < line ? p.snow : p.fuji)[shade], x, y)
    }
  }

  // two low ranges in front
  const ridge = (col: string, h: number, f: number, seed: number) => {
    for (let x = 0; x < W; x++) {
      const y = h * (0.55 + 0.28 * Math.sin(x * f + seed) + 0.17 * Math.sin(x * f * 2.7 + seed * 2))
      px(g, col, x, horizon - Math.round(y), 1, Math.round(y))
    }
  }
  ridge(p.range[0], H * 0.1, 0.032, 1.4)
  // cherry groves far off on the slopes
  const grove = (n: number, y: number, size: number) => {
    for (let i = 0; i < n; i++) {
      const s = clump(size * (0.8 + rnd() * 0.7), size * (0.45 + rnd() * 0.3), p.far, rnd)
      sway.push({ s, x: Math.round(rnd() * W - s.width / 2), y: Math.round(horizon - y - rnd() * size * 0.7 - s.height / 2), amp: 0.7, ph: rnd() * 6 })
    }
  }
  ridge(p.range[1], H * 0.055, 0.05, 4)
  grove(Math.round(W / 26), H * 0.015, Math.max(4, H * 0.024))

  // lake, in bands that pick up the sky
  const depth = H - horizon
  p.lake.forEach((c, i) => px(g, c, 0, horizon + (depth * i) / p.lake.length, W, depth / p.lake.length + 1))
  for (let i = 1; i < p.lake.length; i++) {
    const y = Math.round(horizon + (depth * i) / p.lake.length)
    for (let x = i % 2; x < W; x += 2) px(g, p.lake[i], x, y - 1) // one dithered row between bands
  }
  // faint reflection of Fuji
  g.globalAlpha = 0.35
  for (let y = 0; y < depth * 0.45; y += 2) {
    const half = fw * 0.5 * (1 - y / (depth * 0.5))
    px(g, p.fuji[1], fx - half + (y % 4), horizon + y, half * 2, 1)
  }
  g.globalAlpha = 1

  // torii standing in the water
  const t = Math.max(9, Math.round(H * 0.085))
  const tx = Math.round(W * (W < 220 ? 0.78 : 0.275))
  const ty = horizon + Math.round(depth * 0.3)
  const tw = Math.round(t * 0.42)
  const pw = Math.max(1, Math.round(t * 0.1))
  for (const s of [-1, 1]) {
    px(g, p.torii[0], tx + s * tw - pw / 2, ty - t, pw, t)
    px(g, p.torii[2], tx + s * tw - pw / 2 - 1, ty - 1, pw + 2, 1)
  }
  px(g, p.torii[1], tx - tw - pw, ty - t * 0.72, tw * 2 + pw * 2 + 1, pw)
  px(g, p.torii[0], tx - tw - pw * 2, ty - t - pw + 1, tw * 2 + pw * 4 + 1, pw)
  px(g, p.torii[2], tx - tw - pw * 3, ty - t - pw, tw * 2 + pw * 6 + 1, 1)
  px(g, p.torii[2], tx - tw - pw * 3 - 1, ty - t - pw - 1, 2, 1)
  px(g, p.torii[2], tx + tw + pw * 3, ty - t - pw - 1, 2, 1)
  g.globalAlpha = 0.4
  for (let y = 1; y < t * 0.7; y += 2) for (const s of [-1, 1]) px(g, p.torii[1], tx + s * tw - pw / 2 + (y % 4 ? 0 : 1), ty + y, pw, 1)
  g.globalAlpha = 1

  // near bank, with grass tufts
  const [front, f] = sprite(W, H)
  const bankY = (x: number) => shore + Math.round(H * 0.035 * Math.cos((x / W) * Math.PI * 2 + Math.PI) + Math.sin(x * 0.09) * 1.2)
  for (let x = 0; x < W; x++) {
    const y = bankY(x)
    px(f, p.bank[1], x, y, 1, H - y)
    px(f, p.bank[0], x, y, 1, 1 + ((x * 13) % 7 < 3 ? 1 : 0))
    px(f, p.bank[2], x, y + H * 0.05 + ((x * 5) % 3), 1, H)
    if (rnd() < 0.16) px(f, p.bank[0], x, y - 1 - Math.round(rnd()), 1, 2)
    if (rnd() < 0.1) px(f, p.sakura[2 + Math.floor(rnd() * 2)], x, y + 2 + rnd() * H * 0.04, 2, 1) // fallen petals
  }

  // pagoda on the right bank
  if (W >= 220) {
    const u = Math.max(1, Math.round(H / 125))
    const bx = Math.round(W * 0.765)
    let y = bankY(bx) + 1
    for (let i = 0; i < 3; i++) {
      const w = (13 - i * 3) * u
      const wall = 6 * u
      px(f, p.wall[1], bx - w / 2, y - wall, w, wall)
      px(f, p.wall[0], bx - w / 2, y - wall, w * 0.6, wall)
      for (let k = -1; k <= 1; k++) px(f, p.lamp, bx + k * u * (3.6 - i) - u / 2, y - wall + 2 * u, u, 3 * u)
      y -= wall
      const rw = w + 8 * u
      px(f, p.roof[2], bx - rw / 2, y - u, rw, u)
      px(f, p.roof[1], bx - rw / 2 + u, y - 2 * u, rw - 2 * u, u)
      px(f, p.roof[0], bx - rw / 2 + 3 * u, y - 3 * u, rw - 6 * u, u)
      px(f, p.roof[1], bx - rw / 2 - u, y - 2 * u, u, u)
      px(f, p.roof[1], bx + rw / 2, y - 2 * u, u, u)
      y -= 3 * u
    }
    px(f, p.roof[1], bx - u / 2, y - 7 * u, u, 7 * u)
    px(f, p.lamp, bx - u / 2 - 1, y - 5 * u, u + 2, 1)
    px(f, p.lamp, bx - u / 2 - 1, y - 3 * u, u + 2, 1)
  }

  // cherry trees on the bank
  const h = Math.min(H * 0.42, 26 + W * 0.17)
  const trees: Swayer[] = []
  const plant = (x: number, size: number, dir: number) => trees.push(...tree(f, x, bankY(Math.round(x)) + 2, size, dir, p, p.sakura, rnd))
  if (W >= 220) {
    plant(W * 0.7, h * 0.42, -1)
    plant(W * 0.185, h * 0.5, -1)
  }
  plant(W * 0.93, h * 0.92, -1)
  plant(W * 0.055, h, 1)

  // wisteria hanging from the top corners
  const racemes: Raceme[] = []
  const [vine, v] = sprite(W, Math.ceil(H * 0.2))
  const reach = Math.max(W * 0.13, Math.min(margin, 150)) // stays beside the page column, clear of its header
  const longest = Math.min(H * 0.2, W < 220 ? 14 : 16 + reach * 0.26)
  for (const side of [0, 1]) {
    const at = (d: number) => (side ? W - 1 - d : d)
    const sag = (d: number) => Math.round(2 + Math.sin(d * 0.07) * 2 - (d / reach) * 2)
    for (let d = 0; d < reach; d++) px(v, p.bark[(d % 3) + 0], at(d), sag(d), 1, d < reach * 0.6 ? 3 : 2)
    for (let d = 0; d < reach; d += 3 + Math.floor(rnd() * 4)) {
      const len = Math.max(6, longest * (1 - (d / reach) * 0.72) * (0.55 + rnd() * 0.45))
      const s = raceme(Math.round(len), len > 26 ? 4 : len > 14 ? 3 : 2, p.wisteria, rnd)
      racemes.push({ s, x: at(d) - Math.floor(s.width / 2), y: sag(d) + 2, amp: len * 0.09, ph: at(d) * 0.05 })
    }
    for (let d = 0; d < reach; d += 1.5) {
      const x = at(d + rnd() * 3)
      const y = sag(d) + rnd() * 6 - 3
      px(v, p.leaf[Math.floor(rnd() * 3)], x, y, 3, 1)
      px(v, p.leaf[Math.floor(rnd() * 3)], x + 1, y + 1, 2, 1)
    }
  }

  // clouds: flat stacked bars
  const clouds = Array.from({ length: Math.max(3, Math.round(W / 90)) }, (_, i) => {
    const w = 26 + rnd() * 34
    const [s, c] = sprite(w, 7)
    px(c, p.cloud[0], 0, 5, w, 2)
    px(c, p.cloud[1], w * 0.12, 3, w * 0.66, 2)
    px(c, p.cloud[2], w * 0.3, 1, w * 0.3, 2)
    return { s, x: (i * W) / Math.max(3, Math.round(W / 90)) + rnd() * 30, y: Math.round(H * (0.27 + rnd() * 0.2)), v: 0.25 + rnd() * 0.3 }
  })

  const petals = Array.from({ length: Math.min(34, Math.round(W / 14)) }, () => ({
    x: rnd() * W, y: H * (0.35 + rnd() * 0.6), v: 3.5 + rnd() * 3, ph: rnd() * 6, c: p.sakura[2 + Math.floor(rnd() * 3)],
  }))
  const glints = Array.from({ length: Math.round(W / 9) }, () => ({ x: rnd() * W, y: horizon + 2 + rnd() * (shore - horizon), w: 3 + rnd() * 7, ph: rnd() * 6 }))

  /** Draw the moment t (seconds). */
  return (out: CanvasRenderingContext2D, t: number) => {
    out.clearRect(0, 0, W, H)
    // the breeze swells and fades instead of ticking like a metronome
    const gust = 0.65 + 0.35 * Math.sin(t * 0.23)
    const wind = (ph: number, amp: number) => Math.round((Math.sin(t * 1.15 - ph) * 0.8 + Math.sin(t * 0.47 - ph * 1.7) * 0.4) * amp * gust)

    out.globalAlpha = light ? 0.75 : 0.5
    for (const c of clouds) out.drawImage(c.s, Math.round(((c.x + t * c.v) % (W + 80)) - 60), c.y)
    out.globalAlpha = 1
    out.drawImage(back, 0, 0)
    out.globalAlpha = light ? 0.7 : 0.35
    for (const q of glints) px(out, p.glint, q.x + Math.round(Math.sin(t * 0.5 + q.ph) * 3), q.y, q.w, 1)
    out.globalAlpha = 1
    for (const s of sway) out.drawImage(s.s, s.x + wind(s.ph, s.amp), s.y)
    out.drawImage(front, 0, 0)
    for (const s of trees) out.drawImage(s.s, s.x + wind(s.ph, s.amp), s.y)
    for (const q of petals) {
      const y = H * 0.35 + ((q.y + t * q.v) % (H * 0.63))
      const x = (((q.x + t * q.v * 0.9 + Math.sin(t * 0.9 + q.ph) * 5) % W) + W) % W
      const flip = Math.sin(t * 2 + q.ph) > 0
      px(out, q.c, x, y, flip ? 2 : 1, flip ? 1 : 2)
    }
    for (const r of racemes) {
      // each row lags the one above it, so the flower curls as it swings
      for (let y = 0; y < r.s.height; y += 2) {
        const k = y / r.s.height
        out.drawImage(r.s, 0, y, r.s.width, 2, r.x + wind(r.ph + k * 0.9, r.amp * k * 1.4), r.y + y, r.s.width, 2)
      }
    }
    out.drawImage(vine, 0, 0)
  }
}

export default function Scene() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    const out = el?.getContext('2d')
    if (!el || !out) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let draw: ReturnType<typeof paint> | null = null
    let timer = 0
    let key = ''
    const tick = () => {
      clearTimeout(timer)
      if (document.hidden) return
      draw?.(out, calm.matches ? 0 : performance.now() / 1000)
      if (!calm.matches) timer = window.setTimeout(tick, 100) // 10 frames a second suits pixel art, and batteries
    }
    const build = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      const light = document.documentElement.dataset.theme === 'light'
      const now = `${w}x${h}${light}`
      if (!w || !h || now === key) return
      key = now
      const size = w < 700 ? 3 : Math.max(4, Math.round(w / 480))
      el.width = Math.ceil(w / size)
      el.height = Math.ceil(h / size)
      draw = paint(el.width, el.height, light, (w - 880) / 2 / size)
      tick()
    }
    build()
    const sizes = new ResizeObserver(build)
    sizes.observe(el)
    const theme = new MutationObserver(build)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    document.addEventListener('visibilitychange', tick)
    calm.addEventListener('change', tick)
    return () => {
      clearTimeout(timer)
      sizes.disconnect()
      theme.disconnect()
      document.removeEventListener('visibilitychange', tick)
      calm.removeEventListener('change', tick)
    }
  }, [])
  return <canvas ref={ref} className="scene" aria-hidden />
}
