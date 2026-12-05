import type { DateKey } from './types'

/** Local-time `YYYY-MM-DD` (not UTC — a late-night entry belongs to today). */
export const toDateKey = (d: Date = new Date()): DateKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** The shape of a `YYYY-MM-DD` key, for checking input. */
export const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

/** Local midnight of a `YYYY-MM-DD` key. */
export const fromDateKey = (key: DateKey) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** A month for a Monday-first grid: the blank cells before the 1st, then every day's key. `month` is 0–11. */
export const monthDays = (year: number, month: number) => ({
  blanks: (new Date(year, month, 1).getDay() + 6) % 7,
  days: Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => toDateKey(new Date(year, month, i + 1))),
})

// Every page changes day at midnight: something done at 00:30 belongs to the new day.

/** The day evening planning is for: tomorrow. */
export const planDate = (now: Date) => toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))

/** From 4 PM to midnight: plan tomorrow and close today. Matches the Evening theme. */
export const isEvening = (now: Date) => now.getHours() >= 16

/** ISO week key, e.g. `2027-W03`. Weeks start on Monday; week 1 holds the year's first Thursday. */
export const isoWeek = (d: Date) => {
  const thursday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const dayOfYear = Math.round((+thursday - +new Date(thursday.getFullYear(), 0, 1)) / 86_400_000)
  return `${thursday.getFullYear()}-W${String(Math.floor(dayOfYear / 7) + 1).padStart(2, '0')}`
}

/** The seven dates of an ISO week key, Monday first. */
export const weekDays = (week: string) => {
  const [y, w] = week.split('-W').map(Number)
  const jan4 = new Date(y, 0, 4) // always in week 1
  return Array.from({ length: 7 }, (_, i) => toDateKey(new Date(y, 0, 4 - ((jan4.getDay() + 6) % 7) + (w - 1) * 7 + i)))
}

/** The ISO week `n` weeks after (or before, if negative) `week`. */
export const addWeeks = (week: string, n: number) => {
  const monday = fromDateKey(weekDays(week)[0])
  return isoWeek(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7 * n))
}

/** The week to review: last week on Monday and Tuesday, when this one has barely begun; otherwise this week. */
export const reviewWeek = (now: Date) => {
  const week = isoWeek(now)
  return now.getDay() === 1 || now.getDay() === 2 ? addWeeks(week, -1) : week
}
