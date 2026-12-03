import type { DateKey } from './types'

/** Local-time `YYYY-MM-DD` (not UTC — a late-night entry belongs to today). */
export const toDateKey = (d: Date = new Date()): DateKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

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
  const day = fromDateKey(goalDay(now))
  const week = isoWeek(day)
  return day.getDay() === 1 || day.getDay() === 2 ? addWeeks(week, -1) : week
}
