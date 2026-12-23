// A tab left open keeps running the version it loaded, even after a new one is deployed.
// When she comes back to it on the home screen (nothing in progress), check and reload if there's a newer build.
let busy = false

const script = (html: string) => html.match(/assets\/index-[\w-]+\.js/)?.[0]

export async function reloadIfOutdated() {
  if (!import.meta.env.PROD || busy) return
  busy = true
  try {
    // index.html by name isn't in the offline cache, so this always asks the server
    const res = await fetch('./index.html', { cache: 'no-cache' })
    const latest = res.ok ? script(await res.text()) : undefined
    const mine = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src
    // try each new version once, so a flaky connection can't cause a reload loop
    if (latest && mine && !mine.endsWith(latest) && sessionStorage.getItem('ciel.reloadedFor') !== latest) {
      sessionStorage.setItem('ciel.reloadedFor', latest)
      if (document.visibilityState === 'visible') location.reload()
    }
  } catch {
    // offline: keep using this copy
  } finally {
    busy = false
  }
}
