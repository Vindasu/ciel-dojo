import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import Scene from './components/Scene'
import { unlockAudioOnFirstTap } from './lib/cats'
import { unlockSpeechOnFirstTap } from './lib/speech'

// apply the saved theme before first paint (no dark flash in light mode)
document.documentElement.dataset.theme = localStorage.getItem('ciel.theme') === 'light' ? 'light' : 'dark'

unlockSpeechOnFirstTap()
unlockAudioOnFirstTap()

// offline copy of the app (production only; the dev server has no sw.js)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

// The kanji fonts' stylesheet is bigger than the rest of the page put together, so it doesn't get to hold up the first screen.
const kanjiFonts = document.createElement('link')
kanjiFonts.rel = 'stylesheet'
kanjiFonts.href = 'https://fonts.googleapis.com/css2?family=BIZ+UDPMincho:wght@400;700&family=BIZ+UDPGothic:wght@400;700&family=Klee+One:wght@400;600&display=swap'
document.head.append(kanjiFonts)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Scene />
    <App />
  </StrictMode>,
)
