import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Scene />
    <App />
  </StrictMode>,
)
