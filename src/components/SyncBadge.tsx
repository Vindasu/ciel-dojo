import type { SyncState } from '../lib/sync'

const LABEL: Record<SyncState['status'], string> = {
  off: 'saved on this device',
  relogin: 'sync needs a re-login',
  changed: 'password changed',
  syncing: 'syncing…',
  ok: 'synced',
  offline: 'offline — saved here',
  error: 'sync problem',
}

export function ago(t?: number) {
  if (!t) return ''
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.round(s / 60)}m ago`
  return `${Math.round(s / 3600)}h ago`
}

export function SyncBadge({ sync, onClick }: { sync: SyncState; onClick?: () => void }) {
  const icon = sync.status === 'ok' ? '☁' : sync.status === 'syncing' ? '⟳' : sync.status === 'off' ? '💾' : '⚠'
  return (
    <button type="button" className={`sync-badge sb-${sync.status}`} onClick={onClick} title={sync.msg ?? LABEL[sync.status]}>
      <span aria-hidden>{icon}</span> {LABEL[sync.status]}
      {sync.status === 'ok' && sync.at ? <small> · {ago(sync.at)}</small> : null}
    </button>
  )
}
