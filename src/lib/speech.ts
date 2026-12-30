import type { Line } from '../data/types'

// Japanese text-to-speech for the listening section (Web Speech API, offline on most devices).

let voices: SpeechSynthesisVoice[] = []
function loadVoices() {
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ja'))
}
if (typeof speechSynthesis !== 'undefined') {
  loadVoices()
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

export const speechAvailable = () => typeof speechSynthesis !== 'undefined'
export const japaneseVoiceCount = () => voices.length

function pickVoice(s: Line['s']) {
  if (!voices.length) return undefined
  const male = voices.find((v) => /ichiro|keita|otoya|male|男|daichi|naoki/i.test(v.name))
  const females = voices.filter((v) => v !== male && /haruka|ayumi|kyoko|nanami|sayaka|female|女|google/i.test(v.name))
  if (s === 'M') return male ?? voices[0]
  if (s === 'F') return females[0] ?? voices[voices.length > 1 ? 1 : 0]
  // narrator: a different voice from the female speaker when possible
  return females[1] ?? females[0] ?? voices[0]
}

let token = 0
export function stopSpeech() {
  token++
  if (speechAvailable()) speechSynthesis.cancel()
}

/** Speak lines in order. Different voices / pitch per speaker. Resolves when finished or stopped. */
export function speakLines(lines: Line[], rate = 0.9, onLine?: (i: number) => void): Promise<void> {
  stopSpeech()
  const my = ++token
  return new Promise((resolve) => {
    if (!speechAvailable()) return resolve()
    let i = 0
    const next = () => {
      if (my !== token || i >= lines.length) return resolve()
      const ln = lines[i]
      onLine?.(i)
      const u = new SpeechSynthesisUtterance(ln.t.replace(/　/g, ' '))
      u.lang = 'ja-JP'
      const v = pickVoice(ln.s)
      if (v) u.voice = v
      u.rate = rate
      // If only one voice exists, pitch distinguishes speakers.
      u.pitch = ln.s === 'M' ? 0.75 : ln.s === 'F' ? 1.3 : 1
      u.onend = () => {
        i++
        setTimeout(next, ln.s === 'N' ? 700 : 350)
      }
      u.onerror = () => {
        i++
        next()
      }
      speechSynthesis.speak(u)
    }
    next()
  })
}

/** Read one word or sentence aloud. */
export const say = (t: string, rate = 0.85) => void speakLines([{ s: 'N', t }], rate)

/** iOS/Safari only allow speech after a user gesture. Speak a silent utterance on the first tap. */
export function unlockSpeechOnFirstTap() {
  if (!speechAvailable()) return
  const unlock = () => {
    try {
      const u = new SpeechSynthesisUtterance(' ')
      u.volume = 0
      u.lang = 'ja-JP'
      speechSynthesis.speak(u)
      loadVoices()
    } catch {
      /* ignore */
    }
  }
  document.addEventListener('pointerdown', unlock, { once: true, capture: true })
}
