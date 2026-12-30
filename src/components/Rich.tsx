import { Fragment } from 'react'

/** The ★ in a sentence-building question, or a numbered blank like ［1］. */
export const isMarker = (t: string) => t === '＿★＿' || t === '★' || /^［\d］$/.test(t)
export const Marker = ({ t }: { t: string }) => <span className={t === '＿★＿' ? 'star-blank' : t === '★' ? 'star' : 'blank-no'}>{t}</span>

/** Question text. [[word]] gets underlined like on the test. This never uses innerHTML, so text can't turn into code. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\[\[.+?\]\]|＿★＿|★|［\d］)/g)
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (p.startsWith('[[') && p.endsWith(']]')) return <u key={i}>{p.slice(2, -2)}</u>
        if (isMarker(p)) return <Marker key={i} t={p} />
        return <Fragment key={i}>{p}</Fragment>
      })}
    </span>
  )
}
