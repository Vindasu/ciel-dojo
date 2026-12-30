import { useEffect, useRef } from 'react'
import { drawSprite, rowsFor, type CatName } from '../lib/cats'

/** A pixel cat sitting in place with the original 2-frame bob. mood: hop on 'happy', shake on 'sad'. */
export function Cat({
  type,
  scale = 5,
  flip = false,
  mood = 'idle',
  bubble,
  onClick,
}: {
  type: CatName
  scale?: number
  flip?: boolean
  mood?: 'idle' | 'happy' | 'sad'
  bubble?: string
  onClick?: () => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const rows = rowsFor(type)
  const h = rows.length + 1
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const c = cv.getContext('2d')!
    c.imageSmoothingEnabled = false
    const draw = (frame: number) => {
      c.clearRect(0, 0, 14, h)
      drawSprite(c, rows, 1, frame)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(0)
    let raf = 0
    let drawn = -1
    const tick = (t: number) => {
      const frame = Math.floor(t / (mood === 'happy' ? 110 : 150)) % 2
      if (frame !== drawn) draw((drawn = frame))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [rows, h, mood])
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      className={`cat cat-${mood}`}
      onClick={onClick}
      type={onClick ? 'button' : undefined}
      aria-label={onClick ? (type === 'shuna' ? 'Pet Shuna-chan' : 'Pet Benimaru-kun') : undefined}
    >
      {bubble ? <span className="bubble">{bubble}</span> : null}
      <canvas
        ref={ref}
        width={14}
        height={h}
        style={{ width: 14 * scale, height: h * scale, transform: flip ? 'scaleX(-1)' : undefined }}
      />
    </Tag>
  )
}
