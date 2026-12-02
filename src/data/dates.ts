import type { DateKey } from './types'

/** Local-time `YYYY-MM-DD` (not UTC — a late-night entry belongs to today). */
export const toDateKey = (d: Date = new Date()): DateKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Local midnight of a `YYYY-MM-DD` key. */
export const fromDateKey = (key: DateKey) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** A goal day runs from 4 AM to 4 AM, so at 00:30 the evening (and its goals) still belongs to yesterday. */
const DAY_STARTS = 4

/** The day whose goals are current: today, or yesterday before 4 AM. */
export const goalDay = (now: Date) =>
  toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - DAY_STARTS))

/** The day evening planning is for: tomorrow, or between midnight and 4 AM the day that just started. */
export const planDate = (now: Date) =>
  toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() < DAY_STARTS ? 0 : 1)))

/** 5 PM to 4 AM: plan tomorrow and close today. */
export const isEvening = (now: Date) => now.getHours() >= 17 || now.getHours() < DAY_STARTS
