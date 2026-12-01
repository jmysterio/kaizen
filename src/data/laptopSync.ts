import Dexie from 'dexie'
import { useSyncExternalStore } from 'react'
import { exportBackup } from './backup'
import { db as shared, type KaizenDB } from './db'
import { laptopAddress, savedAddress } from './laptop'

/**
 * One way: phone → laptop. The phone always saves first; this sends a copy of everything afterwards.
 * The app must be open, and Tailscale and the laptop on, for a copy to arrive. If not, it is retried later.
 */
export type SyncState =
  | { status: 'off' } // no laptop address yet
  | { status: 'waiting' } // on this phone only
  | { status: 'sending' }
  | { status: 'sent'; at: number }
  | { status: 'failed'; message: string; help?: string }
  | { status: 'fewer'; laptopRecords: number; records: number }

interface Receipt {
  address: string
  sha256: string
  at: number
  fewer?: { laptopRecords: number; records: number }
}

const RECEIPT = 'laptopReceipt' // in meta, which is never sent, so saving a receipt can't cause another send
const UNREACHABLE = {
  message: 'Can’t reach your laptop.',
  help: 'Check that it’s awake, Tailscale is on for both, and the receiver is running.',
}
const DELAY = 5_000

/** The export without photos and meta. The same data always gives the same bytes, so fingerprints can be compared. */
export async function syncBody(db: KaizenDB = shared): Promise<{ body: string; records: number }> {
  const { tables, ...rest } = await exportBackup(db)
  delete tables.meta
  // `laptopAddress` was stored here for a day (2026-12-01); it belongs to one device.
  tables.settings = tables.settings.filter((s) => !String(s.key).startsWith('photo.') && s.key !== 'laptopAddress')
  const { settings, ...user } = tables
  const rows = Object.values(user).flat()
  const lastChange = rows.reduce((max, r) => Math.max(max, Number(r.updatedAt) || 0), 0)
  return { body: JSON.stringify({ ...rest, exportedAt: lastChange, tables: { ...user, settings } }), records: rows.length }
}

export async function fingerprint(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}

let state: SyncState = { status: 'off' }
const listeners = new Set<() => void>()
const set = (next: SyncState) => {
  state = next
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useLaptopSync = () => useSyncExternalStore(subscribe, () => state)

/** Something changed since the copy being sent was made, so "sent" would be about older data. */
let dirty = false

async function attempt(force: boolean): Promise<void> {
  const address = laptopAddress(savedAddress())
  if (!address) return set({ status: 'off' })
  dirty = false
  const { body, records } = await syncBody()
  // A wiped or brand-new phone has nothing worth keeping.
  if (!records) return set({ status: 'waiting' })
  const sha256 = await fingerprint(body)
  const receipt = (await shared.meta.get(RECEIPT))?.value as Receipt | undefined
  const show = (r: Receipt) => set(dirty ? { status: 'waiting' } : r.fewer ? { status: 'fewer', ...r.fewer } : { status: 'sent', at: r.at })
  if (!force && receipt?.address === address && receipt.sha256 === sha256) return show(receipt)

  set({ status: 'sending' })
  let res: Response
  try {
    res = await fetch(`${address}/sync/kaizen`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    return set({ status: 'failed', ...UNREACHABLE })
  }
  if (!res.ok) return set({ status: 'failed', message: `Your laptop refused the copy (${res.status}).` })
  const reply = await res.json().catch(() => null)
  if (reply?.sha256 !== sha256)
    return set({ status: 'failed', message: 'Your laptop’s copy doesn’t match this phone. Try Sync now.' })
  const next: Receipt = { address, sha256, at: Date.now() }
  if (reply.fewer) next.fewer = { laptopRecords: reply.laptopRecords, records: reply.records }
  await shared.meta.put({ key: RECEIPT, value: next })
  show(next)
}

let running: Promise<void> | undefined
let again = false

/** Sends if anything changed since the last confirmed copy. `force` sends anyway. Only one send runs at a time. */
export function syncNow(force = false): Promise<void> {
  if (running) {
    again = true
    return running
  }
  running = (async () => {
    do {
      again = false
      await attempt(force).catch((e) => set({ status: 'failed', message: (e as Error).message }))
    } while (again)
  })().finally(() => (running = undefined))
  return running
}

/** Called once at launch. */
export function startLaptopSync() {
  // Plain http (Wi-Fi tests) has no crypto.subtle, and that test copy must never reach the laptop anyway.
  if (!isSecureContext) return
  let timer: ReturnType<typeof setTimeout> | undefined
  const flush = () => {
    clearTimeout(timer)
    timer = undefined
    void syncNow()
  }
  Dexie.on('storagemutated', (parts) => {
    // Only meta changed (receipts, error log): nothing to send.
    if (Object.keys(parts).every((p) => p.includes('/meta/'))) return
    dirty = true
    if (state.status !== 'off' && state.status !== 'sending') set({ status: 'waiting' })
    clearTimeout(timer)
    timer = setTimeout(flush, DELAY)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' || timer) flush()
  })
  addEventListener('online', flush)
  flush()
}
