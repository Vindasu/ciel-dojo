import { accountOf, openJSON, sealJSON, type Session } from './auth'
import { cloudEnabled, CloudError, rpc, type VaultGet, type VaultPut } from './cloud'
import { setSpareKey, type Help } from './password'
import { mergeData, type UserData } from './progress'
import { helpEnabled } from './spareKey'

type SyncStatus = 'off' | 'relogin' | 'changed' | 'syncing' | 'ok' | 'offline' | 'error'
export interface SyncState {
  status: SyncStatus
  at?: number
  msg?: string
}

/** JSON with the keys in order, so two copies with the same data always match. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`
  if (v && typeof v === 'object')
    return `{${Object.keys(v as object)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + stable((v as Record<string, unknown>)[k]))
      .join(',')}}`
  return JSON.stringify(v)
}

/**
 * Keeps an encrypted copy of someone's progress in the cloud.
 * - pull(): get the cloud copy, merge it, and send it back if we had anything new
 * - schedule(): save soon, once things settle down
 * - flush(): save now, because the tab is closing or they're logging out
 * These run one at a time. If another device saved first, we merge and try again.
 */
export class Sync {
  private version = 0
  private chain: Promise<unknown> = Promise.resolve()
  private timer = 0
  private dirty = false
  private s: Session
  private getData: () => UserData
  private apply: (d: UserData) => void
  private emit: (st: SyncState) => void
  private onHelp: (h: Help) => void
  private stopped = false

  constructor(s: Session, getData: () => UserData, apply: (d: UserData) => void, emit: (st: SyncState) => void, onHelp: (h: Help) => void) {
    this.s = s
    this.getData = getData
    // a request can still be out when this stops, and it can't be allowed to touch the next session
    this.apply = (d) => void (this.stopped || apply(d))
    this.emit = (st) => void (this.stopped || emit(st))
    this.onHelp = (h) => void (this.stopped || onHelp(h))
  }

  static stateFor(s: Session): SyncState {
    if (!cloudEnabled) return { status: 'off' }
    if (!s.token) return { status: 'relogin', msg: 'Log out and back in once to turn on cloud sync.' }
    return { status: 'syncing' }
  }

  private run<T>(job: () => Promise<T>) {
    const p = this.chain.then(job, job)
    this.chain = p.catch(() => {})
    return p
  }

  private fail(e: unknown) {
    const code = e instanceof CloudError ? e.code : 'error'
    if (code === 'conflict') {
      // still racing another device, so try again in a bit
      this.schedule(1500)
      return
    }
    if (code === 'changed') {
      // the old password can't send anything anymore
      this.emit({ status: 'changed', msg: 'Your password was changed. Enter the new one to keep syncing.' })
      this.stop()
      return
    }
    if (code === 'offline') this.emit({ status: 'offline', msg: 'Offline — progress is saved on this device and will sync when you’re back online.' })
    else if (code === 'auth')
      this.emit({ status: 'error', msg: 'The cloud copy of this username uses a different password, so it can’t sync.' })
    else if (code === 'locked') this.emit({ status: 'error', msg: 'Too many wrong tries on this account — sync paused for a few minutes.' })
    else this.emit({ status: 'error', msg: 'Sync hit a snag; it will retry automatically.' })
  }

  pull() {
    return this.run(async () => {
      if (this.stopped) return
      this.emit({ status: 'syncing' })
      try {
        const got = await rpc<VaultGet>('vault_get', { p_user: this.s.user, p_token: this.s.token })
        if (got.error === 'missing') {
          await this.pushNow(this.getData(), false)
          const spare = helpEnabled && !!this.s.fresh
          if (spare) await setSpareKey(this.s, true)
          this.onHelp({ temp: false, spare })
          return
        }
        if (got.error) throw new CloudError(got.error)
        if (got.spare !== undefined) this.onHelp({ temp: !!got.temp, spare: got.spare })
        const remote = await openJSON<UserData>(this.s, got.data!)
        this.version = got.version!
        const local = this.getData()
        const merged = mergeData(local, remote)
        if (stable(merged) !== stable(local)) this.apply(merged)
        if (stable(merged) !== stable(remote)) await this.pushNow(merged, false)
        else this.emit({ status: 'ok', at: Date.now() })
      } catch (e) {
        this.fail(e)
      }
    })
  }

  private async pushNow(data: UserData, keepalive: boolean, attempts = 4): Promise<void> {
    const acct = accountOf(this.s.user)
    if (!acct) return
    this.dirty = false
    const sealed = await sealJSON(this.s, data)
    const res = await rpc<VaultPut>(
      'vault_put',
      { p_user: this.s.user, p_token: this.s.token, p_salt: acct.salt, p_iter: acct.iter, p_data: sealed, p_base_version: this.version },
      keepalive,
    )
    if (res.ok) {
      this.version = res.version!
      this.emit({ status: 'ok', at: Date.now() })
      return
    }
    if (res.error === 'conflict' && attempts > 1 && res.data) {
      // Another device saved first. Merge the two and try again.
      const remote = await openJSON<UserData>(this.s, res.data)
      this.version = res.version!
      const merged = mergeData(this.getData(), remote)
      this.apply(merged)
      // wait a random moment, or two devices could keep bumping into each other
      await new Promise((r) => setTimeout(r, 120 + Math.random() * 380))
      return this.pushNow(merged, keepalive, attempts - 1)
    }
    throw new CloudError(res.error ?? 'error')
  }

  /** Saves soon. Every new change restarts the wait. */
  schedule(delay = 2500) {
    if (this.stopped) return
    this.dirty = true
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => this.flush(), delay)
  }

  flush(keepalive = false) {
    clearTimeout(this.timer)
    if (!this.dirty) return this.chain
    return this.run(async () => {
      this.emit({ status: 'syncing' })
      try {
        await this.pushNow(this.getData(), keepalive)
      } catch (e) {
        this.dirty = true
        this.fail(e)
      }
    })
  }

  stop() {
    this.stopped = true
    clearTimeout(this.timer)
  }
}
