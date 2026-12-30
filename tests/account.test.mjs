import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { load } from './load.mjs'

const { auth, sync, p } = await load(
  { auth: 'src/lib/auth.ts', sync: 'src/lib/sync.ts', p: 'src/lib/progress.ts' },
  { VITE_SYNC_URL: 'https://sync.test', VITE_SYNC_KEY: 'public', VITE_ADMIN_KEY: '' },
)

/** Stands in for the server. Just the functions the app calls, kept in memory. */
const vaults = new Map()
let sent = []
let offline = false
globalThis.fetch = async (url, init) => {
  if (offline) throw new TypeError('offline')
  const a = JSON.parse(init.body)
  const fn = url.split('/').pop()
  sent.push({ fn, keepalive: init.keepalive, size: init.body.length })
  const v = vaults.get(a.p_user)
  const reply = () => {
    if (fn === 'vault_salt') return v ? { salt: v.salt, iter: v.iter } : null
    if (v && v.token !== a.p_token) return { error: 'auth' }
    if (fn === 'vault_get') return v ? { data: v.data, version: v.version } : { error: 'missing' }
    if (fn === 'vault_put') {
      if (v && v.version !== a.p_base_version) return { error: 'conflict', data: v.data, version: v.version }
      const version = (v?.version ?? 0) + 1
      vaults.set(a.p_user, { salt: a.p_salt, iter: a.p_iter, token: a.p_token, data: a.p_data, version })
      return { ok: true, version }
    }
    return { ok: true }
  }
  return new Response(JSON.stringify(reply()))
}
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vaults.clear()
  sent = []
  offline = false
})

const device = (s, data) => {
  const d = { data, states: [] }
  d.sync = new sync.Sync(s, () => d.data, (m) => (d.data = m), (st) => d.states.push(st.status), () => {})
  return d
}

test('sign up, come back, and only the right password opens it', async () => {
  const s = await auth.register('Test.User', 'a-good-password')
  await auth.saveEncrypted(s, { hello: 1 })
  assert.doesNotMatch(localStorage.getItem('ciel.data.v1.test.user'), /hello/)
  assert.deepEqual(await auth.loadEncrypted(await auth.login('test.user', 'a-good-password')), { hello: 1 })
  await assert.rejects(auth.login('test.user', 'a-wrong-password'), /Wrong username or password/)
  auth.persistSession(s, true)
  assert.equal((await auth.restoreSession()).user, 'test.user')
  auth.logout()
  assert.equal(await auth.restoreSession(), null)
})

test('a backup opens on another device with the same password', async () => {
  const s = await auth.register('backup', 'a-good-password')
  await auth.saveEncrypted(s, { n: 5 })
  const file = auth.exportBackup(s)
  localStorage.clear()
  await assert.rejects(auth.importBackup(file, 'a-wrong-password'), /does not match/)
  assert.deepEqual(await auth.loadEncrypted(await auth.importBackup(file, 'a-good-password')), { n: 5 })
})

test('two devices end up with the same progress', async () => {
  const s = await auth.register('both', 'a-good-password')
  const a = device(s, p.recordAnswer(p.freshData(), 'x', true, 1))
  await a.sync.pull()
  const b = device(s, p.recordAnswer(p.freshData(), 'y', true, 1))
  await b.sync.pull()
  await a.sync.pull()
  assert.deepEqual(Object.keys(a.data.items).sort(), ['x', 'y'])
  assert.deepEqual(Object.keys(b.data.items).sort(), ['x', 'y'])
  // both save at once, and the second one has to merge, not overwrite
  a.data = p.recordAnswer(a.data, 'a2', true, 1)
  b.data = p.recordAnswer(b.data, 'b2', true, 1)
  a.sync.schedule(1e6)
  b.sync.schedule(1e6)
  await a.sync.flush()
  await b.sync.flush()
  assert.deepEqual(Object.keys(b.data.items).sort(), ['a2', 'b2', 'x', 'y'])
  a.sync.stop()
  b.sync.stop()
})

test('offline keeps the change and sends it later', async () => {
  const s = await auth.register('off', 'a-good-password')
  const a = device(s, p.freshData())
  await a.sync.pull()
  offline = true
  a.data = p.recordAnswer(a.data, 'x', true, 1)
  a.sync.schedule(1e6)
  await a.sync.flush()
  assert.equal(a.states.at(-1), 'offline')
  offline = false
  await a.sync.flush()
  assert.equal(a.states.at(-1), 'ok')
  assert.equal(vaults.get('off').version, 2)
  a.sync.stop()
})

// A big save used to crash before it was even sent. Browsers also refuse keepalive over 64 KB.
test('saving works however much progress there is', async () => {
  const s = await auth.register('big', 'a-good-password')
  const a = device(s, p.freshData())
  await a.sync.pull()
  a.sync.schedule(1e6)
  await a.sync.flush(true)
  assert.equal(sent.at(-1).keepalive, true)
  a.data = { ...a.data, items: Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`kr-${i}`, { s: 1, c: 1, b: 1, d: 1, t: 1, l: 1 }])) }
  await auth.saveEncrypted(s, a.data)
  assert.deepEqual(await auth.loadEncrypted(s), a.data)
  a.sync.schedule(1e6)
  await a.sync.flush(true)
  assert.ok(sent.at(-1).size > 65_536)
  assert.equal(sent.at(-1).keepalive, false)
  a.sync.stop()
})
