import { useState, type FormEvent } from 'react'
import type { Session } from '../lib/auth'
import { MIN_PASSWORD, type Help } from '../lib/password'
import { helpEnabled } from '../lib/spareKey'

export interface PasswordTools {
  session: Session
  /** null until the server has answered */
  help: Help | null
  changed: boolean
  change: (oldPw: string, newPw: string) => Promise<void>
  reconnect: (newPw: string) => Promise<void>
  setSpare: (on: boolean) => Promise<void>
}

const dismissedKey = (user: string) => `ciel.nohelp.v1.${user}`
const EXPLAIN =
  'If you forget your password, the person who runs this app can set a new one and you keep everything. For that, a spare key is saved that only they can open, so they could also read your study progress.'

function Field({ label, name, fresh }: { label: string; name: string; fresh?: boolean }) {
  return (
    <label>
      <span>{label}</span>
      <input name={name} type="password" required maxLength={256} autoComplete={fresh ? 'new-password' : 'current-password'} />
    </label>
  )
}

function PasswordForm({ kind, tools, done }: { kind: 'change' | 'temp' | 'reconnect'; tools: PasswordTools; done?: () => void }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const get = (k: string) => String(new FormData(form).get(k) ?? '')
    setErr('')
    if (kind !== 'reconnect' && get('new') !== get('again')) return setErr('The two new passwords don’t match.')
    setBusy(true)
    try {
      if (kind === 'reconnect') await tools.reconnect(get('new'))
      else await tools.change(get('old'), get('new'))
      form.reset()
      done?.()
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="pw-form" onSubmit={submit}>
      <input type="text" name="username" autoComplete="username" value={tools.session.user} readOnly hidden />
      {kind === 'reconnect' ? (
        <Field label="New password" name="new" />
      ) : (
        <>
          <Field label={kind === 'temp' ? 'Temporary password' : 'Current password'} name="old" />
          <Field label={`New password (at least ${MIN_PASSWORD} characters)`} name="new" fresh />
          <Field label="New password again" name="again" fresh />
        </>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Working…' : kind === 'reconnect' ? 'Continue' : 'Change password'}</button>
    </form>
  )
}

/** Shown above the page only when the password needs attention. */
export function PasswordNotice(tools: PasswordTools) {
  const { session, help, changed, setSpare } = tools
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissedKey(session.user)) !== null)
  const [err, setErr] = useState('')
  if (changed)
    return (
      <section className="card pw-notice" role="status">
        <h2>Your password was changed</h2>
        <p>Enter the new one to keep syncing. Anything saved on this device is kept.</p>
        <PasswordForm kind="reconnect" tools={tools} />
      </section>
    )
  if (help?.temp)
    return (
      <section className="card pw-notice" role="status">
        <h2>Choose your own password</h2>
        <p>You’re using a temporary password that an admin set. Everything you saved is still here.</p>
        <PasswordForm kind="temp" tools={tools} />
      </section>
    )
  if (!helpEnabled || !help || help.spare || dismissed) return null
  return (
    <section className="card pw-notice" role="status">
      <h2>New: help with a forgotten password</h2>
      <p>{EXPLAIN}</p>
      {err && <p className="err" role="alert">{err}</p>}
      <p className="pw-row">
        <button className="btn primary" onClick={() => setSpare(true).catch(() => setErr('That didn’t save. Check your connection and try again.'))}>Turn it on</button>
        <button className="btn" onClick={() => { localStorage.setItem(dismissedKey(session.user), '1'); setDismissed(true) }}>No thanks</button>
      </p>
    </section>
  )
}

/** For the settings page. */
export function PasswordSettings(tools: PasswordTools) {
  const { help, setSpare } = tools
  const [msg, setMsg] = useState('')
  const toggle = (on: boolean) => {
    setMsg('')
    setSpare(on).catch(() => setMsg('That didn’t save. Check your connection and try again.'))
  }
  return (
    <>
      <details className="pw-details">
        <summary>Change password</summary>
        <PasswordForm kind="change" tools={tools} done={() => setMsg('Password changed. Your other devices will ask for the new one.')} />
        <p className="fine">Old backup files still need the password they were made with.</p>
      </details>
      {helpEnabled && help && (
        <div>
          <label className="check">
            <input type="checkbox" checked={help.spare} onChange={(e) => toggle(e.target.checked)} />
            <span>Forgotten-password help</span>
          </label>
          <p className="fine">{EXPLAIN}</p>
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
    </>
  )
}
