import { Fragment } from 'react'

/** The ★ slot of a sentence-building question, or a numbered blank ［1］. */
export const isMarker = (t: string) => t === '＿★＿' || t === '★' || /^［\d］$/.test(t)
export const Marker = ({ t }: { t: string }) => <span className={t === '＿★＿' ? 'star-blank' : t === '★' ? 'star' : 'blank-no'}>{t}</span>

/** Renders prompt text: [[word]] → underlined (as on the JLPT), ★ highlighted, newlines kept. Never uses innerHTML. */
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
