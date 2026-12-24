// Forgotten-password help. With the user's OK, the key that opens their data is locked with the
// admin's public key and kept beside their encrypted data. Only the admin's private key opens it, and
// that never goes on the server. vps-infra/admin/reset-password.mjs is the other half of this file.
import { ADMIN_KEY } from './adminKey'
import { b64, unb64 } from './auth'
import { cloudEnabled } from './cloud'

const adminKey = (import.meta.env.VITE_ADMIN_KEY as string | undefined) || ADMIN_KEY
export const helpEnabled = cloudEnabled && Boolean(adminKey)

export async function lockSpareKey(user: string, keyBytes: Uint8Array, publicKey = adminKey) {
  const curve = { name: 'ECDH', namedCurve: 'P-256' }
  const admin = await crypto.subtle.importKey('raw', unb64(publicKey), curve, false, [])
  const once = (await crypto.subtle.generateKey(curve, false, ['deriveBits'])) as CryptoKeyPair
  const oncePublic = new Uint8Array(await crypto.subtle.exportKey('raw', once.publicKey))
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: admin }, once.privateKey, 256)
  // the app and username are mixed in, so one account's spare key can't be passed off as another's
  const info = new TextEncoder().encode(`ciel-dojo|${user}|spare-key-v1`)
  const key = await crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: oncePublic, info },
    await crypto.subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey']),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  )
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, keyBytes as BufferSource))
  return b64(Uint8Array.from([...oncePublic, ...iv, ...box]))
}
