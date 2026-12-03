import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { unlockAudioOnFirstTap } from './lib/cats'
import { unlockSpeechOnFirstTap } from './lib/speech'

// apply the saved theme before first paint (no dark flash in light mode)
document.documentElement.dataset.theme = localStorage.getItem('ciel.theme') === 'light' ? 'light' : 'dark'

unlockSpeechOnFirstTap()
unlockAudioOnFirstTap()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
