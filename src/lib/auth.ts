// Client-side accounts. There is no server on GitHub Pages, so:
//  • passwords are never stored — only a PBKDF2-SHA256 (310k iterations) verifier
//  • each user's progress is encrypted at rest with AES-GCM using a key derived
//    from their password, so another person on the same browser can't read or
//    tamper with it without the password
//  • repeated failed logins are throttled
// With cloud sync configured (see cloud.ts) the same ciphertext is mirrored to the
// server, which never sees the password or key. Without it,
// this keeps progress private per user on a device; it is not a substitute for a
// real backend and the data never leaves the device unless exported.

import { cloudEnabled, rpc, type VaultGet } from './cloud'

export const MIN_PASSWORD = 8
const ITER = 310_000
const USERS_KEY = 'ciel.users.v1'
const DATA_PREFIX = 'ciel.data.v1.'
const THROTTLE_KEY = 'ciel.throttle.v1'
const SESSION_KEY = 'ciel.session.v1'

interface UserRecord {
  salt: string
  verifier: string
  iter: number
  created: number
}

const enc = new TextEncoder()
const dec = new TextDecoder()
// One byte at a time. Spreading the whole array into fromCharCode crashes once there's enough progress to save.
export function b64(buf: ArrayBuffer | Uint8Array) {
  let s = ''
  for (const byte of new Uint8Array(buf)) s += String.fromCharCode(byte)
  return btoa(s)
}
export const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

function users(): Record<string, UserRecord> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}')
  } catch {
    return {}
  }
}

const normalizeUser = (u: string) => u.trim().toLowerCase()
const validUsername = (u: string) => /^[a-z0-9_.-]{2,24}$/.test(normalizeUser(u))
export const userExists = (u: string) => normalizeUser(u) in users()

async function derive(password: string, salt: Uint8Array, iter: number) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations: iter }, base, 512),
  )
  const verifier = b64(await crypto.subtle.digest('SHA-256', bits.slice(0, 32)))
  const keyBytes = bits.slice(32, 64)
  // Cloud access token: independent of both the local verifier and the AES key.
  const tag = enc.encode('ciel-sync-v1')
  const tok = new Uint8Array(tag.length + 32)
  tok.set(tag)
  tok.set(bits.slice(0, 32), tag.length)
  const token = b64(await crypto.subtle.digest('SHA-256', tok))
  return { verifier, keyBytes, token }
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

export interface Session {
  user: string
  key: CryptoKey
  keyBytes: Uint8Array
  /** cloud-sync access token (absent for sessions saved before sync existed) */
  token?: string
  /** just signed up: password help was explained on the form */
  fresh?: boolean
}

export function accountOf(user: string): UserRecord | undefined {
  return users()[user]
}

async function importKey(bytes: Uint8Array) {
  return crypto.subtle.importKey('raw', bytes as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

// ---------- throttling ----------
function throttle(): Record<string, { fails: number; until: number }> {
  try {
    return JSON.parse(localStorage.getItem(THROTTLE_KEY) || '{}')
  } catch {
    return {}
  }
}
function lockedFor(user: string) {
  const t = throttle()[normalizeUser(user)]
  return t ? Math.max(0, t.until - Date.now()) : 0
}
function recordFail(user: string) {
  const t = throttle()
  const u = normalizeUser(user)
  const fails = (t[u]?.fails ?? 0) + 1
  const wait = fails >= 5 ? Math.min(15 * 60_000, 30_000 * 2 ** (fails - 5)) : 0
  t[u] = { fails, until: Date.now() + wait }
  localStorage.setItem(THROTTLE_KEY, JSON.stringify(t))
}
function clearFails(user: string) {
  const t = throttle()
  delete t[normalizeUser(user)]
  localStorage.setItem(THROTTLE_KEY, JSON.stringify(t))
}

// ---------- public API ----------
export async function register(user: string, password: string): Promise<Session> {
  const u = normalizeUser(user)
  if (!validUsername(u)) throw new Error('Username: 2–24 letters, numbers, . _ -')
  if (password.length < MIN_PASSWORD) throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`)
  const all = users()
  if (all[u]) throw new Error('That username already exists on this device.')
  if (cloudEnabled) {
    try {
      const taken = await rpc<{ salt: string } | null>('vault_salt', { p_user: u })
      if (taken) throw new Error('That username is taken — if it’s yours, use Log in instead.')
    } catch (e) {
      if (!(e instanceof Error) || !('code' in e)) throw e // offline: allow, sync claims it later
    }
  }
  const { record, session } = await makeAccount(u, password)
  storeAccount(u, record)
  return { ...session, fresh: true }
}

/** A new salt and keys for this password. Nothing is saved yet. */
export async function makeAccount(user: string, password: string): Promise<{ record: UserRecord; session: Session }> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const { verifier, keyBytes, token } = await derive(password, salt, ITER)
  return {
    record: { salt: b64(salt), verifier, iter: ITER, created: accountOf(user)?.created ?? Date.now() },
    session: { user, key: await importKey(keyBytes), keyBytes, token },
  }
}

export function storeAccount(user: string, record: UserRecord) {
  localStorage.setItem(USERS_KEY, JSON.stringify({ ...users(), [user]: record }))
}

export async function checkPassword(user: string, password: string) {
  const rec = accountOf(user)
  return !!rec && timingSafeEqual((await derive(password, unb64(rec.salt), rec.iter)).verifier, rec.verifier)
}

/** A different salt in the cloud means the password was changed on another device, or by an admin. */
async function changedElsewhere(u: string, salt: string) {
  try {
    const meta = await rpc<{ salt: string } | null>('vault_salt', { p_user: u })
    return !!meta && meta.salt !== salt
  } catch {
    return false
  }
}

export async function login(user: string, password: string): Promise<Session> {
  const u = normalizeUser(user)
  const wait = lockedFor(u)
  if (wait > 0) throw new Error(`Too many tries — wait ${Math.ceil(wait / 1000)}s.`)
  const rec = users()[u]
  // Not on this device yet? Pull the account down from the cloud.
  if (!rec && cloudEnabled) return loginFromCloud(u, password)
  // Always run the KDF so timing doesn't reveal whether the user exists.
  const { verifier, keyBytes, token } = await derive(password, rec ? unb64(rec.salt) : new Uint8Array(16), rec?.iter ?? ITER)
  if (!rec || !timingSafeEqual(verifier, rec.verifier)) {
    if (rec && cloudEnabled && (await changedElsewhere(u, rec.salt))) return loginFromCloud(u, password)
    recordFail(u)
    throw new Error('Wrong username or password.')
  }
  clearFails(u)
  return { user: u, key: await importKey(keyBytes), keyBytes, token }
}

export async function loginFromCloud(u: string, password: string): Promise<Session> {
  let meta: { salt: string; iter: number } | null
  try {
    meta = await rpc<{ salt: string; iter: number } | null>('vault_salt', { p_user: u })
  } catch {
    throw new Error('Can’t reach the cloud to find that account — check your connection.')
  }
  if (!meta) {
    recordFail(u)
    throw new Error('Wrong username or password.')
  }
  const { verifier, keyBytes, token } = await derive(password, unb64(meta.salt), meta.iter)
  const got = await rpc<VaultGet>('vault_get', { p_user: u, p_token: token })
  if (got.error === 'locked') throw new Error('Too many wrong tries — wait a few minutes.')
  if (got.error || !got.data) {
    recordFail(u)
    throw new Error('Wrong username or password.')
  }
  const key = await importKey(keyBytes)
  // make sure it decrypts before saving anything locally
  const box = JSON.parse(got.data)
  await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct))
  const all = users()
  all[u] = { salt: meta.salt, verifier, iter: meta.iter, created: Date.now() }
  localStorage.setItem(USERS_KEY, JSON.stringify(all))
  localStorage.setItem(DATA_PREFIX + u, got.data)
  clearFails(u)
  return { user: u, key, keyBytes, token }
}

/** Keep the session for this tab (or across restarts when remember=true). */
export function persistSession(s: Session, remember: boolean) {
  const v = JSON.stringify({ user: s.user, k: b64(s.keyBytes), t: s.token })
  sessionStorage.setItem(SESSION_KEY, v)
  if (remember) localStorage.setItem(SESSION_KEY, v)
  else localStorage.removeItem(SESSION_KEY)
}

export async function restoreSession(): Promise<Session | null> {
  const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    const { user, k, t } = JSON.parse(raw)
    if (!users()[user]) return null
    const keyBytes = unb64(k)
    return { user, key: await importKey(keyBytes), keyBytes, token: typeof t === 'string' ? t : undefined }
  } catch {
    return null
  }
}

/** Did they ask to stay signed in on this device? */
export const remembered = () => localStorage.getItem(SESSION_KEY) !== null

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
}

// ---------- encrypted storage ----------
export async function sealJSON(s: Session, data: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, s.key, enc.encode(JSON.stringify(data)))
  return JSON.stringify({ iv: b64(iv), ct: b64(ct) })
}

export async function openJSON<T>(s: Session, sealed: string): Promise<T> {
  const { iv, ct } = JSON.parse(sealed)
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, s.key, unb64(ct))
  return JSON.parse(dec.decode(pt)) as T
}

export async function saveEncrypted(s: Session, data: unknown) {
  const sealed = await sealJSON(s, data)
  localStorage.setItem(DATA_PREFIX + s.user, sealed)
  return sealed
}

export async function loadEncrypted<T>(s: Session): Promise<T | null> {
  const raw = localStorage.getItem(DATA_PREFIX + s.user)
  return raw ? openJSON<T>(s, raw) : null
}

/** Encrypted backup file: account record + ciphertext. Restorable with the same password. */
export function exportBackup(s: Session) {
  return JSON.stringify({
    app: 'ciel-jlpt',
    v: 1,
    user: s.user,
    account: users()[s.user],
    data: JSON.parse(localStorage.getItem(DATA_PREFIX + s.user) || 'null'),
  })
}

export async function importBackup(text: string, password: string): Promise<Session> {
  const b = JSON.parse(text)
  if (b?.app !== 'ciel-jlpt' || !b.account || !b.data) throw new Error('Not a Ciel JLPT backup file.')
  const u = normalizeUser(String(b.user))
  if (!validUsername(u)) throw new Error('Bad username in backup.')
  const { verifier, keyBytes } = await derive(password, unb64(b.account.salt), b.account.iter)
  if (!timingSafeEqual(verifier, b.account.verifier)) throw new Error('Password does not match this backup.')
  const key = await importKey(keyBytes)
  // verify the data decrypts before writing anything
  await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.data.iv) }, key, unb64(b.data.ct))
  const all = users()
  all[u] = b.account
  localStorage.setItem(USERS_KEY, JSON.stringify(all))
  localStorage.setItem(DATA_PREFIX + u, JSON.stringify(b.data))
  return { user: u, key, keyBytes }
}
