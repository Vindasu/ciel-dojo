import { useEffect, useState } from 'react'
import { importBackup, login, MIN_PASSWORD, register, userExists, type Session } from '../lib/auth'
import { meow, spawnCat } from '../lib/cats'
import { helpEnabled } from '../lib/spareKey'
import { reloadOnReturn } from '../lib/update'
import { Cat } from '../components/Cat'

export function Login({ onAuth }: { onAuth: (s: Session, remember: boolean) => void }) {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [user, setUser] = useState(() => localStorage.getItem('ciel.lastUser') ?? '')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [remember, setRemember] = useState(true)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [restore, setRestore] = useState<string | null>(null)
  useEffect(reloadOnReturn, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    if (mode === 'up' && pw !== pw2) return setErr('Passwords don’t match.')
    setBusy(true)
    try {
      const s = restore
        ? await importBackup(restore, pw)
        : mode === 'up'
          ? await register(user, pw)
          : await login(user, pw)
      meow(true)
      spawnCat('shuna', 'おかえり！')
      onAuth(s, remember)
    } catch (ex) {
      setErr((ex as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function pickBackup(f: File | undefined) {
    if (!f) return
    if (f.size > 5_000_000) return setErr('Backup file is too large.')
    setRestore(await f.text())
    setErr('')
  }

  return (
    <main className="login">
      <div className="login-cats">
        <Cat type="shuna" scale={7} mood="idle" bubble="にゃ〜" onClick={() => { meow(true); spawnCat('shuna') }} />
        <Cat type="beni" scale={7} flip mood="idle" onClick={() => { meow(true); spawnCat('beni') }} />
      </div>
      <h1 className="logo">
        <span className="logo-jp">にゃんこ道場</span>
        <span className="logo-en">Ciel · JLPT Dojo</span>
      </h1>
      <p className="tagline">N5 / N4 / N3 rapid-fire practice, guarded by Shuna-chan &amp; Benimaru-kun.</p>

      <form className="card login-card" onSubmit={submit}>
        {!restore && (
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'in'} onClick={() => setMode('in')}>Log in</button>
            <button type="button" role="tab" aria-selected={mode === 'up'} onClick={() => setMode('up')}>New player</button>
          </div>
        )}
        {restore ? (
          <p className="hint">Restoring a backup — enter the password it was made with.</p>
        ) : (
          <label>
            <span>Username</span>
            <input
              autoComplete="username"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              maxLength={24}
              required
              autoCapitalize="none"
              spellCheck={false}
            />
          </label>
        )}
        <label>
          <span>Password</span>
          <input
            type="password"
            autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            minLength={mode === 'up' && !restore ? MIN_PASSWORD : 1}
            required
          />
        </label>
        {mode === 'up' && !restore && (
          <label>
            <span>Confirm password</span>
            <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Stay signed in on this device</span>
        </label>
        {err && <p className="err" role="alert">{err}</p>}
        {mode === 'up' && !restore && user && userExists(user) && <p className="err">That name is taken on this device.</p>}
        <button className="btn primary big" disabled={busy}>
          {busy ? '…' : restore ? 'Restore backup' : mode === 'up' ? 'Start training' : 'Enter the dojo'}
        </button>
        <div className="login-foot">
          {restore ? (
            <button type="button" className="link" onClick={() => setRestore(null)}>Cancel restore</button>
          ) : (
            <label className="link file">
              Restore from backup file
              <input type="file" accept="application/json,.json" onChange={(e) => pickBackup(e.target.files?.[0])} />
            </label>
          )}
        </div>
        <p className="fine">
          Progress is encrypted with your password before it’s saved.{' '}
          {helpEnabled
            ? 'If you forget it, ask the person who runs this app to reset it. For that, a spare key only they can open is saved with your account, so they could also read your study progress. You can turn that off under Stats.'
            : 'Passwords can’t be recovered, so keep yours safe.'}
        </p>
      </form>
    </main>
  )
}
