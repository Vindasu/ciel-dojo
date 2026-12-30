import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import Scene from './components/Scene'
import { unlockAudioOnFirstTap } from './lib/cats'
import { unlockSpeechOnFirstTap } from './lib/speech'

// Set the theme before anything shows, or light mode flashes dark first.
document.documentElement.dataset.theme = localStorage.getItem('ciel.theme') === 'light' ? 'light' : 'dark'

unlockSpeechOnFirstTap()
unlockAudioOnFirstTap()

// The offline copy. Only in the real build, since the dev server doesn't have sw.js.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

// The kanji fonts' stylesheet is bigger than the rest of the first screen put together, so don't wait for it.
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
