import { useCallback, useEffect, useRef, useState } from 'react'
import { Flashcards } from './components/Flashcards'
import { KanjiType } from './components/KanjiType'
import { Guide } from './components/Guide'
import { Home } from './components/Home'
import { HoverDict } from './components/HoverDict'
import { KanaDojo } from './components/KanaDojo'
import { SnowPage } from './components/SnowPage'
import { WordList } from './components/WordList'
import { Login } from './components/Login'
import { PasswordNotice, type PasswordTools } from './components/PasswordHelp'
import { BookCheck } from './components/BookCheck'
import { buildPaper, MockPicker } from './components/MockPicker'
import { Quiz } from './components/Quiz'
import { Results } from './components/Results'
import { Setup } from './components/Setup'
import { SpeedHub } from './components/SpeedHub'
import { SpeedRead } from './components/SpeedRead'
import { Stats } from './components/Stats'
import { WordFlash } from './components/WordFlash'
import type { Kind } from './data/types'
import { loadEncrypted, logout as authLogout, persistSession, remembered, restoreSession, saveEncrypted, type Session } from './lib/auth'
import { victoryRun } from './lib/cats'
import { setStudyLevel } from './lib/dict'
import { levelNum } from './lib/gen'
import { changePassword, reconnect, setSpareKey, type Help } from './lib/password'
import { dayKey, freshData, mergeData, pickSession, recordAnswer, type SpeedLog, type UserData } from './lib/progress'
import { Sync, type SyncState } from './lib/sync'
import { reloadIfOutdated } from './lib/update'
import type { QuizCfg, QuizResult, View } from './types'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [data, setDataState] = useState<UserData | null>(null)
  const [view, setView] = useState<View>({ v: 'home' })
  const [booting, setBooting] = useState(true)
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

  const setData = useCallback(
    (f: (d: UserData) => UserData) => {
      setDataState((prev) => {
        if (!prev) return prev
        const next = f(prev)
        latest.current = next
        clearTimeout(saveTimer.current)
        saveTimer.current = window.setTimeout(() => {
          if (session && latest.current) saveEncrypted(session, latest.current)
          syncRef.current?.schedule()
        }, 400)
        return next
      })
    },
    [session],
  )

  // save + sync when the tab is hidden/closed; pull other devices' progress when it comes back
  useEffect(() => {
    const flush = () => {
      if (session && latest.current) saveEncrypted(session, latest.current)
      syncRef.current?.flush(true)
    }
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush()
      else syncRef.current?.pull()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [session])

  // back on the home screen in a tab that was left open: pick up a newer deploy if there is one
  useEffect(() => {
    if (view.v !== 'home') return
    const onVis = () => {
      if (document.visibilityState === 'visible') reloadIfOutdated()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [view.v])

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

  const go = useCallback((v: View) => {
    setView(v)
    window.scrollTo({ top: 0 })
  }, [])

  const start = useCallback((cfg: QuizCfg) => {
    if (!cfg.questions.length) return
    setView({ v: 'quiz', cfg, key: Date.now() })
    window.scrollTo({ top: 0 })
  }, [])

  const onAnswer = useCallback(
    (id: string, correct: boolean, ms: number, hard: boolean) => setData((d) => recordAnswer(d, id, correct, ms, hard)),
    [setData],
  )

  const onFinish = useCallback(
    (res: QuizResult) => {
      const first = new Map<string, boolean>()
      for (const a of res.answers) if (!first.has(a.q.id)) first.set(a.q.id, a.correct)
      const correct = [...first.values()].filter(Boolean).length
      setData((d) => {
        const nd: UserData = {
          ...d,
          bestStreak: Math.max(d.bestStreak, res.bestStreak),
          sessions: [
            ...d.sessions.slice(-499),
            {
              at: Date.now(),
              mode: res.cfg.mode,
              section: res.cfg.section,
              n: first.size,
              correct,
              ms: res.answers.reduce((s, a) => s + a.ms, 0),
              bestStreak: res.bestStreak,
            },
          ],
        }
        if (res.cfg.mode === 'mock' && res.cfg.paper && res.cfg.level) {
          const byKind: Partial<Record<Kind, [number, number]>> = {}
          for (const a of res.answers) {
            const v = byKind[a.q.kind] ?? [0, 0]
            byKind[a.q.kind] = [v[0] + (a.correct ? 1 : 0), v[1] + 1]
          }
          nd.mocks = [...d.mocks, { at: Date.now(), level: res.cfg.level, paper: res.cfg.paper.id, correct, total: first.size, byKind }]
        }
        return nd
      })
      go({ v: 'results', res })
    },
    [setData, go],
  )

  const again = useCallback(
    (res: QuizResult) => {
      const cfg = res.cfg
      if (cfg.mode === 'mock' && cfg.paper && cfg.level) {
        start({ ...cfg, questions: buildPaper(cfg.paper, cfg.level).qs })
      } else if (data) {
        // fresh pick from the same pool: prefer what was missed + due
        const pool = [...new Map(cfg.questions.map((q) => [q.id, q])).values()]
        start({ ...cfg, questions: pickSession(pool, data, pool.length) })
      }
    },
    [start, data],
  )

  // reading-speed drills: keep their own history, and count toward today's activity / streak
  const logSpeed = useCallback(
    (l: SpeedLog) =>
      setData((d) => {
        const dk = dayKey(l.at)
        const day = d.days[dk] ?? { n: 0, c: 0 }
        return {
          ...d,
          speed: [...(d.speed ?? []), l].slice(-400),
          days: { ...d.days, [dk]: { n: day.n + l.total, c: day.c + l.correct } },
        }
      }),
    [setData],
  )

  const doLogout = () => {
    if (session && latest.current) saveEncrypted(session, latest.current)
    syncRef.current?.flush(true)
    syncRef.current?.stop()
    syncRef.current = null
    setSyncState({ status: 'off' })
    authLogout()
    setSession(null)
    setDataState(null)
    setView({ v: 'home' })
  }

  /** Carry on with a new password: stop everything that still uses the old one, then save and reopen. */
  const adopt = async (next: { session: Session; data: UserData }) => {
    syncRef.current?.stop()
    clearTimeout(saveTimer.current)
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

  const level1 = levelNum(data.level)
  // furigana goes on words above the lowest level being studied (N4+N5 → above N4)
  setStudyLevel(level1)
  return (
    <>
      <HoverDict />
      {(view.v === 'home' || view.v === 'stats') && <PasswordNotice key={session.user} {...passwordTools} />}
      {view.v === 'home' && <Home user={session.user} data={data} sync={syncState} setLevel={(l) => setData((d) => ({ ...d, level: l }))} toggleTheme={() => setData((d) => ({ ...d, theme: d.theme === 'light' ? 'dark' : 'light' }))} go={go} start={start} onLogout={doLogout} />}
      {view.v === 'setup' && <Setup section={view.section} data={data} go={go} start={start} />}
      {view.v === 'quiz' && (
        <Quiz key={view.key} cfg={view.cfg} sound={data.sound} rate={data.speechRate} onAnswer={onAnswer} onFinish={onFinish} onQuit={() => go({ v: 'home' })} />
      )}
      {view.v === 'flash' && (
        <Flashcards
          data={data}
          go={go}
          onGrade={onAnswer}
          onDone={(n, c) => {
            if (n >= 10 && c / n >= 0.8) victoryRun(2)
            setData((d) => ({ ...d, sessions: [...d.sessions.slice(-499), { at: Date.now(), mode: 'flash', section: 'kanji', n, correct: c, ms: 0, bestStreak: 0 }] }))
            go({ v: 'home' })
          }}
        />
      )}
      {view.v === 'ktype' && (
        <KanjiType
          key={view.key}
          data={data}
          go={go}
          onGrade={onAnswer}
          onDone={(n, c) => {
            if (n >= 10 && c / n >= 0.8) victoryRun(2)
            setData((d) => ({ ...d, sessions: [...d.sessions.slice(-499), { at: Date.now(), mode: 'flash', section: 'kanji', n, correct: c, ms: 0, bestStreak: 0 }] }))
            go({ v: 'home' })
          }}
        />
      )}
      {view.v === 'results' && <Results res={view.res} sound={data.sound} go={go} again={() => again(view.res)} />}
      {view.v === 'stats' && <Stats data={data} session={session} sync={syncState} syncNow={() => syncRef.current?.pull()} go={go} setData={setData} logout={doLogout} password={passwordTools} />}
      {view.v === 'guide' && <Guide go={go} level={level1} />}
      {view.v === 'mock' && <MockPicker data={data} go={go} start={start} />}
      {view.v === 'kana' && <KanaDojo go={go} />}
      {view.v === 'snow' && <SnowPage go={go} />}
      {view.v === 'words' && <WordList go={go} level={level1} />}
      {view.v === 'book' && <BookCheck data={data} go={go} start={start} />}
      {view.v === 'speed' && <SpeedHub data={data} go={go} />}
      {view.v === 'speedread' && (
        <SpeedRead key={view.key} mode={view.mode} pace={view.pace || 120} data={data} go={go} log={logSpeed} />
      )}
      {view.v === 'flashwords' && (
        <WordFlash key={view.key} data={data} go={go} log={logSpeed} setFlashMs={(ms) => setData((d) => ({ ...d, flashMs: ms }))} />
      )}
    </>
  )
}
