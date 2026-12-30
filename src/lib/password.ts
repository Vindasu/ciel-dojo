import { checkPassword, loadEncrypted, loginFromCloud, makeAccount, MIN_PASSWORD, openJSON, sealJSON, storeAccount, type Session } from './auth'
import { cloudEnabled, CloudError, rpc, type VaultGet, type VaultPut } from './cloud'
import { mergeData, type UserData } from './progress'
import { helpEnabled, lockSpareKey } from './spareKey'

/** What the server tells us about this account's password. */
export interface Help {
  /** an admin set this password */
  temp: boolean
  /** there's a spare key, so an admin can reset it */
  spare: boolean
}

const WHY: Record<string, string> = {
  offline: 'You need to be online to change your password.',
  locked: 'Too many wrong tries. Wait a few minutes.',
  changed: 'Your password was already changed on another device.',
}

/** Locks everything again with a new password, here and in the cloud. The caller has to save what comes back. */
export async function changePassword(s: Session, oldPw: string, newPw: string, current: () => UserData) {
  if (newPw.length < MIN_PASSWORD) throw new Error(`The new password must be at least ${MIN_PASSWORD} characters.`)
  if (newPw === oldPw) throw new Error('Choose a password that’s different from the current one.')
  if (!(await checkPassword(s.user, oldPw))) throw new Error('The current password is wrong.')
  const next = await makeAccount(s.user, newPw)
  let data = current()
  if (cloudEnabled) {
    if (!s.token) throw new Error('Log out and back in once, then try again.')
    try {
      for (let tries = 4; ; tries--) {
        const got = await rpc<VaultGet>('vault_get', { p_user: s.user, p_token: s.token })
        if (got.error === 'missing') break // It never made it to the cloud. The next sync creates it with the new password.
        if (got.error) throw new CloudError(got.error)
        data = mergeData(current(), await openJSON<UserData>(s, got.data!))
        const res = await rpc<VaultPut>('vault_rekey', {
          p_user: s.user,
          p_token: s.token,
          p_salt: next.record.salt,
          p_iter: next.record.iter,
          p_new_token: next.session.token,
          p_data: await sealJSON(next.session, data),
          p_base_version: got.version,
          p_spare: got.spare && helpEnabled ? await lockSpareKey(s.user, next.session.keyBytes) : null,
        })
        if (res.ok) break
        if (res.error !== 'conflict' || tries <= 1) throw new CloudError(res.error ?? 'error')
      }
    } catch (e) {
      throw new Error(WHY[(e as CloudError).code] ?? 'The password couldn’t be changed. Try again in a minute.', { cause: e })
    }
  }
  storeAccount(s.user, next.record)
  return { session: next.session, data }
}

/** The password changed somewhere else. Sign in with the new one and keep anything that was only saved here. */
export async function reconnect(s: Session, newPw: string, current: () => UserData) {
  const session = await loginFromCloud(s.user, newPw)
  const cloud = await loadEncrypted<UserData>(session)
  return { session, data: cloud ? mergeData(current(), cloud) : current() }
}

/** Turns forgotten-password help on or off. */
export async function setSpareKey(s: Session, on: boolean) {
  const res = await rpc<VaultPut>('vault_spare', { p_user: s.user, p_token: s.token, p_spare: on ? await lockSpareKey(s.user, s.keyBytes) : null })
  if (!res.ok) throw new CloudError(res.error ?? 'error')
}
