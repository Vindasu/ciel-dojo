import { useState } from 'react'

/** Remembered "show furigana on everything" switch. */
export function useFurigana(): [boolean, () => void] {
  const [on, setOn] = useState(() => localStorage.getItem('ciel.furigana') === '1')
  const toggle = () =>
    setOn((v) => {
      localStorage.setItem('ciel.furigana', v ? '0' : '1')
      return !v
    })
  return [on, toggle]
}
