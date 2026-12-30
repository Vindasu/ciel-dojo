import { useCallback, useEffect, useState } from 'react'
import { HoverDict } from './components/HoverDict'
import { PasswordNotice, type PasswordTools } from './components/PasswordHelp'
import type { Kind } from './data/types'
import type { Session } from './lib/auth'
import { victoryRun } from './lib/cats'
import { levelNum, setStudyLevel } from './lib/level'
import { dayKey, pickSession, recordAnswer, type SpeedLog, type UserData } from './lib/progress'
import { buildPaper } from './lib/questions/mock'
import type { SyncState } from './lib/sync'
import { reloadOnReturn } from './lib/update'
import { BookCheck } from './screens/BookCheck'
import { Flashcards } from './screens/Flashcards'
import { Guide } from './screens/Guide'
import { Home } from './screens/Home'
import { KanaDojo } from './screens/KanaDojo'
import { KanjiType } from './screens/KanjiType'
import { MockPicker } from './screens/MockPicker'
import { Quiz } from './screens/Quiz'
import { Results } from './screens/Results'
import { Setup } from './screens/Setup'
import { SnowPage } from './screens/SnowPage'
import { SpeedHub } from './screens/SpeedHub'
import { SpeedRead } from './screens/SpeedRead'
import { Stats } from './screens/Stats'
import { WordFlash } from './screens/WordFlash'
import { WordList } from './screens/WordList'
import type { QuizCfg, QuizResult, View } from './types'

/** Everything behind the login. It loads as its own file, because the question bank is most of the download. */
export function Dojo({
  session,
  data,
  sync,
  password,
  setData,
  syncNow,
  logout,
}: {
  session: Session
  data: UserData
  sync: SyncState
  password: PasswordTools
  setData: (f: (d: UserData) => UserData) => void
  syncNow: () => void
  logout: () => void
}) {
  const [view, setView] = useState<View>({ v: 'home' })

  // back on the home screen in a tab that was left open: pick up a newer deploy if there is one
  const atHome = view.v === 'home'
  useEffect(() => (atHome ? reloadOnReturn() : undefined), [atHome])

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
        start({ ...cfg, questions: buildPaper(cfg.paper, cfg.level) })
      } else {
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

  /** Flashcards and typed kanji both end here. */
  const cardsDone = useCallback(
    (n: number, correct: number) => {
      if (n >= 10 && correct / n >= 0.8) victoryRun(2)
      setData((d) => ({ ...d, sessions: [...d.sessions.slice(-499), { at: Date.now(), mode: 'flash', section: 'kanji', n, correct, ms: 0, bestStreak: 0 }] }))
      go({ v: 'home' })
    },
    [setData, go],
  )

  const level1 = levelNum(data.level)
  // furigana goes on words above the lowest level being studied (N4+N5 → above N4)
  setStudyLevel(level1)
  return (
    <>
      <HoverDict />
      {(view.v === 'home' || view.v === 'stats') && <PasswordNotice key={session.user} {...password} />}
      {view.v === 'home' && <Home user={session.user} data={data} sync={sync} setLevel={(l) => setData((d) => ({ ...d, level: l }))} toggleTheme={() => setData((d) => ({ ...d, theme: d.theme === 'light' ? 'dark' : 'light' }))} go={go} start={start} onLogout={logout} />}
      {view.v === 'setup' && <Setup section={view.section} data={data} go={go} start={start} />}
      {view.v === 'quiz' && (
        <Quiz key={view.key} cfg={view.cfg} sound={data.sound} rate={data.speechRate} onAnswer={onAnswer} onFinish={onFinish} onQuit={() => go({ v: 'home' })} />
      )}
      {view.v === 'flash' && <Flashcards data={data} go={go} onGrade={onAnswer} onDone={cardsDone} />}
      {view.v === 'ktype' && <KanjiType key={view.key} data={data} go={go} onGrade={onAnswer} onDone={cardsDone} />}
      {view.v === 'results' && <Results res={view.res} sound={data.sound} go={go} again={() => again(view.res)} />}
      {view.v === 'stats' && <Stats data={data} session={session} sync={sync} syncNow={syncNow} go={go} setData={setData} logout={logout} password={password} />}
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
