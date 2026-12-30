// A tab left open keeps running the old version after we publish a new one.
// So when someone comes back to it and isn't in the middle of anything, check and reload.
let busy = false

const script = (html: string) => html.match(/assets\/index-[\w-]+\.js/)?.[0]

async function reloadIfOutdated() {
  if (!import.meta.env.PROD || busy) return
  busy = true
  try {
    // the offline copy doesn't have index.html by name, so this always asks the server
    const res = await fetch('./index.html', { cache: 'no-cache' })
    const latest = res.ok ? script(await res.text()) : undefined
    const mine = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src
    // only try each new version once, or a bad connection could keep reloading forever
    if (latest && mine && !mine.endsWith(latest) && sessionStorage.getItem('ciel.reloadedFor') !== latest) {
      sessionStorage.setItem('ciel.reloadedFor', latest)
      if (document.visibilityState === 'visible') location.reload()
    }
  } catch {
    // offline, so this copy will do
  } finally {
    busy = false
  }
}

/** Checks each time the tab is shown again. Gives back the cleanup, so an effect can use it as is. */
export function reloadOnReturn() {
  const onVis = () => {
    if (document.visibilityState === 'visible') reloadIfOutdated()
  }
  document.addEventListener('visibilitychange', onVis)
  return () => document.removeEventListener('visibilitychange', onVis)
}

const RETRIED = 'ciel.retriedLoad'
/**
 * Loads a part of the app that's in its own file. If we just published, that file might be gone,
 * so reload once to get the new page. If that doesn't help, the caller says so.
 */
export async function loadPart<T>(get: () => Promise<T>): Promise<T> {
  try {
    const part = await get()
    sessionStorage.removeItem(RETRIED)
    return part
  } catch (e) {
    if (!navigator.onLine || sessionStorage.getItem(RETRIED)) throw e
    sessionStorage.setItem(RETRIED, '1')
    location.reload()
    return new Promise<T>(() => {}) // we're reloading, so never finish
  }
}
