import { useState } from 'react'

/** The "furigana on everything" switch. It remembers what you picked. */
export function useFurigana(): [boolean, () => void] {
  const [on, setOn] = useState(() => localStorage.getItem('ciel.furigana') === '1')
  const toggle = () =>
    setOn((v) => {
      localStorage.setItem('ciel.furigana', v ? '0' : '1')
      return !v
    })
  return [on, toggle]
}
