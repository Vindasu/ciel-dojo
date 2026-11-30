import { useEffect, useRef, useState } from 'react'
import { drawSprite, meow, SHUNA } from '../lib/cats'

// Shuna-chan plays fetch. Tap the bottle cap to toss it (or drag & fling to aim).
// The cap flies and bounces; Shuna-chan chases it, leaps for mid-air catches,
// and trots it back to the slot.

const CAP_PAL: Record<string, string> = { r: '#b8453a', R: '#f7a58a', W: '#fff6e6', k: '#7a2a22' }
// face-on frame and edge-on frame alternate while spinning
const CAP_FACE = ['..rrrr..', '.rRRRRr.', 'rRWWWWRr', 'rRWRRWRr', 'rRWRRWRr', 'rRWWWWRr', '.rRRRRr.', '..rrrr..']
const CAP_EDGE = ['........', '........', '........', 'rRrRrRrR', 'RRRRRRRR', 'kkkkkkkk', '........', '........']

const S = 4 // Shuna pixel size
const CS = 3 // cap pixel size
const CAP = 8 * CS
const SW = 12 * S
const SH = 8 * S
const G = 1800
const RUN = 540
const TROT = 340
const HOME_X = 74

type CapState = 'home' | 'flying' | 'resting' | 'carried'

const CHASE_LINES = ['にゃっ！', '!!', 'mine!!', 'キャップ！']
const CATCH_LINES = ['ナイスキャッチ！', 'got it!', '*proud trot*', 'にゃふん']
const RETURN_LINES = ['もう一回！', 'again! again!', 'throw it, human', 'はい、どうぞ', '*drops it at your feet*']

function drawRows(c: CanvasRenderingContext2D, rows: string[], pal: Record<string, string>, x: number, y: number, s: number) {
  for (let r = 0; r < rows.length; r++)
    for (let i = 0; i < rows[r].length; i++) {
      const ch = rows[r][i]
      if (ch === '.') continue
      c.fillStyle = pal[ch]
      c.fillRect(Math.round(x + i * s), Math.round(y + r * s), s, s)
    }
}

export function Fetch({ sound }: { sound: boolean }) {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const bubbleRef = useRef<HTMLSpanElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const [capHome, setCapHome] = useState(true)
  const [count, setCount] = useState(() => Number(localStorage.getItem('ciel.fetches') || 0))
  const st = useRef({
    cap: { x: 0, y: 0, vx: 0, vy: 0, state: 'home' as CapState, spin: 0 },
    cat: { x: HOME_X, jump: 0, vy: 0, face: 1 as 1 | -1, mode: 'idle' as 'idle' | 'wait' | 'chase' | 'return', waitUntil: 0 },
    bubbleUntil: 0,
    W: 0,
    H: 0,
  })
  const soundRef = useRef(sound)
  soundRef.current = sound
  const drag = useRef<{ x: number; y: number; t: number } | null>(null)

  const say = (text: string, ms = 1400) => {
    const b = bubbleRef.current
    if (!b) return
    b.textContent = text
    b.style.opacity = '1'
    st.current.bubbleUntil = performance.now() + ms
  }

  useEffect(() => {
    const cv = cvRef.current!
    const c = cv.getContext('2d')!
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      st.current.W = innerWidth
      st.current.H = innerHeight
      cv.width = innerWidth * dpr
      cv.height = innerHeight * dpr
      cv.style.width = innerWidth + 'px'
      cv.style.height = innerHeight + 'px'
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.imageSmoothingEnabled = false
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    let last = performance.now()
    const floor = () => st.current.H - 14

    const tick = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000)
      last = t
      const s = st.current
      const { cap, cat } = s
      const W = s.W
      const F = floor()

      // ---- cap physics ----
      if (cap.state === 'flying' || cap.state === 'resting') {
        cap.vy += G * dt
        cap.x += cap.vx * dt
        cap.y += cap.vy * dt
        cap.spin += Math.abs(cap.vx) * dt * 0.05 + (cap.state === 'flying' ? dt * 6 : 0)
        if (cap.x < 0) {
          cap.x = 0
          cap.vx = -cap.vx * 0.7
        }
        if (cap.x + CAP > W) {
          cap.x = W - CAP
          cap.vx = -cap.vx * 0.7
        }
        if (cap.y + CAP >= F) {
          cap.y = F - CAP
          cap.vy = Math.abs(cap.vy) > 160 ? -cap.vy * 0.45 : 0
          cap.vx *= 0.82
          if (cap.vy === 0) {
            cap.vx *= 1 - Math.min(1, 4 * dt)
            if (Math.abs(cap.vx) < 12) {
              cap.vx = 0
              cap.state = 'resting'
            }
          }
        }
      }

      // ---- Shuna-chan ----
      const grounded = cat.jump <= 0 && cat.vy >= 0
      if (!grounded || cat.vy < 0) {
        cat.vy += G * dt
        cat.jump -= cat.vy * dt
        if (cat.jump <= 0) {
          cat.jump = 0
          cat.vy = 0
        }
      }
      if (cat.mode === 'wait' && t >= cat.waitUntil) {
        cat.mode = 'chase'
        say(CHASE_LINES[(Math.random() * CHASE_LINES.length) | 0], 900)
      }
      let moving = false
      if (cat.mode === 'chase') {
        const capCx = cap.x + CAP / 2
        const catCx = cat.x + SW / 2
        const dx = capCx - catCx
        if (Math.abs(dx) > 4) {
          cat.face = dx > 0 ? 1 : -1
          cat.x += Math.sign(dx) * Math.min(Math.abs(dx), RUN * dt)
          moving = true
        }
        cat.x = Math.max(0, Math.min(W - SW, cat.x))
        const catTop = F - SH - cat.jump
        const capBottom = cap.y + CAP
        // leap for a falling cap that's within reach
        if (cat.jump === 0 && cap.state === 'flying' && cap.vy > 0 && Math.abs(dx) < 70 && capBottom > F - 150 && capBottom < F - SH - 6)
          cat.vy = -640
        // catch / pick up: cap overlaps Shuna-chan's body
        const overlap = cap.x < cat.x + SW && cap.x + CAP > cat.x && cap.y < catTop + SH && capBottom > catTop - 4
        if (overlap) {
          const midAir = cat.jump > 8 || capBottom < F - 4
          cap.state = 'carried'
          cat.mode = 'return'
          say(midAir ? 'ナイスキャッチ！' : CATCH_LINES[(Math.random() * CATCH_LINES.length) | 0])
          if (midAir) meow(soundRef.current)
        }
      } else if (cat.mode === 'return') {
        const dx = HOME_X - cat.x
        if (Math.abs(dx) > 3) {
          cat.face = dx > 0 ? 1 : -1
          cat.x += Math.sign(dx) * Math.min(Math.abs(dx), TROT * dt)
          moving = true
        } else if (cat.jump === 0) {
          // drop it back in the slot
          cap.state = 'home'
          cat.mode = 'idle'
          cat.face = 1
          setCapHome(true)
          setCount((n) => {
            const v = n + 1
            localStorage.setItem('ciel.fetches', String(v))
            return v
          })
          meow(soundRef.current)
          say(RETURN_LINES[(Math.random() * RETURN_LINES.length) | 0], 1800)
          btnRef.current?.classList.remove('thunk')
          void btnRef.current?.offsetWidth
          btnRef.current?.classList.add('thunk')
        }
      }

      // ---- draw ----
      c.clearRect(0, 0, W, s.H)
      const frameMs = cat.mode === 'chase' ? 70 : cat.mode === 'return' ? 110 : 160
      const bob = moving || cat.mode === 'idle' ? Math.floor(t / frameMs) % 2 : 0
      const sy = F - SH - cat.jump
      c.save()
      if (cat.face === 1) {
        c.translate(cat.x + SW, sy)
        c.scale(-1, 1)
      } else c.translate(cat.x, sy)
      c.scale(S, S)
      drawSprite(c, SHUNA, 0, bob)
      if (cap.state === 'carried') {
        c.scale(1 / S, 1 / S)
        // held in her mouth, in front of her face
        drawRows(c, CAP_FACE, CAP_PAL, -4 * 2, 3 * S + bob * S, 2)
      }
      c.restore()
      if (cap.state === 'flying' || cap.state === 'resting') {
        const rows = cap.state === 'flying' && Math.floor(cap.spin) % 2 ? CAP_EDGE : CAP_FACE
        drawRows(c, rows, CAP_PAL, cap.x, cap.y, CS)
      }

      // bubble follows her head
      const b = bubbleRef.current
      if (b) {
        // keep the bubble fully on screen
        const bw = b.offsetWidth
        const bx = Math.max(6, Math.min(W - bw - 6, cat.x + SW / 2 - bw / 2))
        b.style.transform = `translate(${bx}px, ${sy - 8}px) translateY(-100%)`
        if (t > s.bubbleUntil) b.style.opacity = '0'
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const toss = (vx: number, vy: number) => {
    const s = st.current
    if (s.cap.state !== 'home') {
      say('wait for me!', 900)
      return
    }
    const r = btnRef.current!.getBoundingClientRect()
    s.cap = { x: r.left + r.width / 2 - CAP / 2, y: r.top, vx, vy, state: 'flying', spin: 0 }
    s.cat.mode = 'wait'
    s.cat.waitUntil = performance.now() + 220
    setCapHome(false)
  }

  const onDown = (e: React.PointerEvent) => {
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now() }
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const dt = Math.max(40, performance.now() - d.t) / 1000
    if (Math.hypot(dx, dy) < 14) {
      // simple tap: a random lob across the screen
      const far = innerWidth * (0.35 + Math.random() * 0.55)
      const vy = -(900 + Math.random() * 450)
      const air = (2 * -vy) / G
      toss(far / air, vy)
    } else {
      const clamp = (v: number) => Math.max(-1700, Math.min(1700, v))
      toss(clamp((dx / dt) * 1.3), clamp(Math.min(-300, (dy / dt) * 1.3)))
    }
  }

  return (
    <>
      <canvas ref={cvRef} className="fetch-layer" aria-hidden />
      <span ref={bubbleRef} className="bubble fetch-bubble" aria-hidden />
      <button
        ref={btnRef}
        className={`fetch-btn ${capHome ? '' : 'empty'}`}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toss(innerWidth * 0.5, -1100)
          }
        }}
        aria-label={capHome ? 'Toss the bottle cap for Shuna-chan' : 'Shuna-chan is fetching the bottle cap'}
        title="Tap to toss · drag & fling to aim"
      >
        <svg viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden>
          {CAP_FACE.flatMap((row, y) =>
            [...row].map((ch, x) => (ch === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={CAP_PAL[ch]} />)),
          )}
        </svg>
        {count > 0 && <span className="fetch-count">×{count}</span>}
      </button>
    </>
  )
}
