// Talks to the database functions in supabase/schema.sql.
// The address is set when the app is built. Without one, sync is just off.

const URL = (import.meta.env.VITE_SYNC_URL as string | undefined)?.replace(/\/+$/, '')
const KEY = import.meta.env.VITE_SYNC_KEY as string | undefined

/** Browsers refuse to finish a request over 64 KB after the page closes. Bigger saves go out the normal way, or they'd just fail. */
const KEEPALIVE_MAX = 60_000

export const cloudEnabled = Boolean(URL && KEY)

export class CloudError extends Error {
  code: string
  constructor(code: string) {
    super(code)
    this.code = code
  }
}

export async function rpc<T>(fn: 'vault_salt' | 'vault_get' | 'vault_put' | 'vault_spare' | 'vault_rekey', args: Record<string, unknown>, keepalive = false): Promise<T> {
  if (!cloudEnabled) throw new CloudError('off')
  const body = JSON.stringify(args)
  let res: Response
  try {
    res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      // Old Supabase keys are JWTs and go in both headers. The new ones (sb_publishable_…) only go in apikey.
      headers: {
        apikey: KEY!,
        ...(KEY!.startsWith('eyJ') ? { Authorization: `Bearer ${KEY}` } : {}),
        'Content-Type': 'application/json',
      },
      body,
      keepalive: keepalive && body.length < KEEPALIVE_MAX,
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    })
  } catch {
    throw new CloudError('offline')
  }
  if (!res.ok) throw new CloudError(`http-${res.status}`)
  return (await res.json()) as T
}

export interface VaultGet {
  data?: string
  version?: number
  updated_at?: string
  /** missing if the server doesn't have password help yet */
  spare?: boolean
  temp?: boolean
  error?: 'missing' | 'auth' | 'locked' | 'changed'
}
export interface VaultPut {
  ok?: boolean
  version?: number
  error?: 'missing' | 'auth' | 'locked' | 'changed' | 'conflict'
  data?: string
}
