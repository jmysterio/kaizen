import { Check, CloudOff, RefreshCw, TriangleAlert } from 'lucide-react'
import { syncNow, useLaptopSync, type SyncState } from '../data/laptopSync'

const when = (t: number) => {
  const d = new Date(t)
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00a0') // keep AM/PM on the same line
  return d.toDateString() === new Date().toDateString() ? `today at\u00a0${time}` : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${time}`
}

const syncText = (s: SyncState, details: boolean): string => {
  switch (s.status) {
    case 'off': return ''
    case 'waiting': return 'On this phone only'
    case 'sending': return 'Sending to your laptop…'
    case 'sent': return `Sent to your laptop, ${when(s.at)}`
    case 'failed': return `On this phone only. ${s.message}${details && s.help ? ` ${s.help}` : ''}`
    case 'fewer':
      return `This phone has ${s.records} records, and your laptop has ${s.laptopRecords}. If that’s unexpected, restore a backup before writing more. Nothing on the laptop was replaced.`
  }
}

const ICONS = { off: CloudOff, waiting: CloudOff, sending: RefreshCw, sent: Check, failed: CloudOff, fewer: TriangleAlert }

/** Says whether the latest data is on the laptop yet. Hidden until a laptop address is set. Settings shows the details. */
export function SyncStatus({ details = false }: { details?: boolean }) {
  const s = useLaptopSync()
  if (s.status === 'off') return null
  const Icon = ICONS[s.status]
  const retry = !details && (s.status === 'waiting' || s.status === 'failed')
  return (
    <div className="glass flex min-h-11 items-center gap-2 rounded-card px-4 py-2 text-sm">
      <Icon size={18} strokeWidth={1.75} aria-hidden className="shrink-0" />
      <span role="status" className="min-w-0 flex-1">{syncText(s, details)}</span>
      {retry && (
        <button className="min-h-11 shrink-0 px-2 font-medium underline underline-offset-4" onClick={() => void syncNow(true)}>
          Sync now
        </button>
      )}
    </div>
  )
}
