import { Fragment } from 'react'

/** Renders prompt text: [[word]] → underlined (as on the JLPT), ★ highlighted, newlines kept. Never uses innerHTML. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\[\[.+?\]\]|＿★＿|★|［\d］)/g)
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (p.startsWith('[[') && p.endsWith(']]')) return <u key={i}>{p.slice(2, -2)}</u>
        if (p === '＿★＿') return <span key={i} className="star-blank">＿★＿</span>
        if (p === '★') return <span key={i} className="star">★</span>
        if (/^［\d］$/.test(p)) return <span key={i} className="blank-no">{p}</span>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </span>
  )
}
