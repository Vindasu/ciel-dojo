import { useCallback, useEffect, useRef, useState } from 'react'
import type { PasswordTools } from './components/PasswordHelp'
import type { Dojo as DojoType } from './Dojo'
import { loadEncrypted, logout as authLogout, persistSession, remembered, restoreSession, saveEncrypted, type Session } from './lib/auth'
import { changePassword, reconnect, setSpareKey, type Help } from './lib/password'
import { freshData, mergeData, type UserData } from './lib/progress'
import { Sync, type SyncState } from './lib/sync'
import { loadPart } from './lib/update'
import { Login } from './screens/Login'

// start fetching right away, so it's usually here before anyone has typed a password
const dojo = import('./Dojo')
dojo.catch(() => {}) // only matters once someone is signed in

/** Who is signed in, their saved progress, and keeping it in sync. The screens are in Dojo. */
export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [data, setDataState] = useState<UserData | null>(null)
  const [booting, setBooting] = useState(true)
  const [Dojo, setDojo] = useState<typeof DojoType | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const saveTimer = useRef<number>(0)
  const latest = useRef<UserData | null>(null)
  const syncRef = useRef<Sync | null>(null)
  const [syncState, setSyncState] = useState<SyncState>({ status: 'off' })
  const [help, setHelp] = useState<Help | null>(null)

  const open = useCallback(async (s: Session) => {
    let d: UserData | null = null
    try {
      d = await loadEncrypted<UserData>(s)
    } catch {
      d = null
    }
    setSession(s)
    localStorage.setItem('ciel.lastUser', s.user)
    // ask the browser not to evict saved progress under storage pressure / inactivity
    navigator.storage?.persist?.().catch(() => {})
    const merged = { ...freshData(), ...(d ?? {}) }
    latest.current = merged
    setDataState(merged)
    // cloud sync: pull other devices' progress, merge, push back
    syncRef.current?.stop()
    syncRef.current = null
    setHelp(null)
    const st = Sync.stateFor(s)
    setSyncState(st)
    if (st.status === 'syncing') {
      const sync = new Sync(
        s,
        () => latest.current!,
        (remoteMerged) => {
          latest.current = remoteMerged
          setDataState(remoteMerged)
          saveEncrypted(s, remoteMerged)
        },
        setSyncState,
        setHelp,
      )
      syncRef.current = sync
      sync.pull()
    }
  }, [])

  useEffect(() => {
    restoreSession()
      .then((s) => (s ? open(s) : undefined))
      .finally(() => setBooting(false))
  }, [open])

  const signedIn = !!session
  useEffect(() => {
    if (signedIn)
      loadPart(() => dojo)
        .then((m) => setDojo(() => m.Dojo))
        .catch(() => setLoadFailed(true))
  }, [signedIn])

  const setData = useCallback(
    (f: (d: UserData) => UserData) => {
      setDataState((prev) => {
        if (!prev) return prev
        const next = f(prev)
        latest.current = next
        clearTimeout(saveTimer.current)
        saveTimer.current = window.setTimeout(() => {
          saveTimer.current = 0
          if (session && latest.current) saveEncrypted(session, latest.current)
          syncRef.current?.schedule()
        }, 400)
        return next
      })
    },
    [session],
  )

  const saveNow = useCallback(() => {
    if (session && latest.current) saveEncrypted(session, latest.current)
    // an answer from the last moment is still waiting on the timer, so sync doesn't know about it yet
    if (saveTimer.current) syncRef.current?.schedule()
    clearTimeout(saveTimer.current)
    saveTimer.current = 0
    syncRef.current?.flush(true)
  }, [session])

  // save + sync when the tab is hidden/closed; pull other devices' progress when it comes back
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') saveNow()
      else syncRef.current?.pull()
    }
    window.addEventListener('pagehide', saveNow)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pagehide', saveNow)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [saveNow])

  // light / dark theme → <html data-theme=…> (also remembered locally so the login screen matches)
  useEffect(() => {
    const t = data?.theme ?? (localStorage.getItem('ciel.theme') === 'light' ? 'light' : 'dark')
    document.documentElement.dataset.theme = t
    localStorage.setItem('ciel.theme', t)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#d3e4ff' : '#1e2a72')
  }, [data?.theme])

  // Japanese typeface preference → <html data-jp=…>
  useEffect(() => {
    document.documentElement.dataset.jp = data?.jpFont ?? 'textbook'
  }, [data?.jpFont])

  const doLogout = () => {
    saveNow()
    syncRef.current?.stop()
    syncRef.current = null
    setSyncState({ status: 'off' })
    authLogout()
    setSession(null)
    setDataState(null)
  }

  /** Carry on with a new password: stop everything that still uses the old one, then save and reopen. */
  const adopt = async (next: { session: Session; data: UserData }) => {
    syncRef.current?.stop()
    clearTimeout(saveTimer.current)
    saveTimer.current = 0
    await saveEncrypted(next.session, mergeData(latest.current!, next.data))
    persistSession(next.session, remembered())
    await open(next.session)
  }

  if (booting) return <div className="boot">にゃ…</div>
  if (!session || !data)
    return (
      <Login
        onAuth={(s, remember) => {
          persistSession(s, remember)
          localStorage.setItem('ciel.lastUser', s.user)
          open(s)
        }}
      />
    )

  const passwordTools: PasswordTools = {
    session,
    help,
    changed: syncState.status === 'changed',
    change: async (oldPw, newPw) => adopt(await changePassword(session, oldPw, newPw, () => latest.current!)),
    reconnect: async (newPw) => adopt(await reconnect(session, newPw, () => latest.current!)),
    setSpare: async (on) => {
      await setSpareKey(session, on)
      setHelp({ temp: false, ...help, spare: on })
    },
  }

  if (loadFailed)
    return (
      <div className="boot load-failed">
        <p>The rest of the app didn’t load. Check your connection.</p>
        <button className="btn primary" onClick={() => location.reload()}>Try again</button>
      </div>
    )
  if (!Dojo) return <div className="boot">にゃ…</div>
  return (
    <Dojo session={session} data={data} sync={syncState} password={passwordTools} setData={setData} syncNow={() => syncRef.current?.pull()} logout={doLogout} />
  )
}
