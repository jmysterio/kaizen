import { useLiveQuery } from 'dexie-react-hooks'
import { db as shared, type KaizenDB } from '../db'
import { DATE_KEY } from '../dates'
import { makeRepo } from '../repo'
import type { CalendarEvent, DateKey } from '../types'
import { goalTargets } from './goals'

export const CATEGORIES: { id: CalendarEvent['category']; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'trip', label: 'Trip' },
  { id: 'milestone', label: 'Milestone' },
  { id: 'deadline', label: 'Deadline' },
]

export type EventInput = Pick<CalendarEvent, 'title' | 'category' | 'startDate' | 'endDate' | 'note'>

const lastDay = (e: Pick<CalendarEvent, 'startDate' | 'endDate'>) => e.endDate ?? e.startDate

/** Checks and tidies an event: a title, a known category, real dates, and an end that isn't before the start. */
function clean(input: EventInput): EventInput {
  const title = input.title.trim()
  if (!title) throw new Error('Give the event a name.')
  if (!CATEGORIES.some((c) => c.id === input.category)) throw new Error('Choose a kind of event.')
  if (!DATE_KEY.test(input.startDate)) throw new Error('Choose a start date.')
  const endDate = input.endDate && input.endDate !== input.startDate ? input.endDate : undefined
  if (endDate && (!DATE_KEY.test(endDate) || endDate < input.startDate)) throw new Error('The end can’t be before the start.')
  return { title, category: input.category, startDate: input.startDate, endDate, note: input.note?.trim() || undefined }
}

export const addEvent = async (input: EventInput, db: KaizenDB = shared) => makeRepo(db.events).create(clean(input))
export const updateEvent = async (id: string, input: EventInput, db: KaizenDB = shared) => makeRepo(db.events).update(id, clean(input))
export const removeEvent = (id: string, db: KaizenDB = shared) => makeRepo(db.events).remove(id)

/** Events that touch the year, including a trip that starts in December and ends in January. */
export const eventsInYear = async (year: number, db: KaizenDB = shared) =>
  (await db.events.where('startDate').belowOrEqual(`${year}-12-31`).filter((e) => !e.deletedAt && lastDay(e) >= `${year}-01-01`).toArray())
    .sort((a, b) => a.startDate.localeCompare(b.startDate))

/** Events still ahead or under way on `today`, soonest first. */
export const upcomingEvents = async (today: DateKey, limit = 5, db: KaizenDB = shared) =>
  (await db.events.filter((e) => !e.deletedAt && lastDay(e) >= today).toArray())
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, limit)

export const eventsOn = (date: DateKey, events: CalendarEvent[]) => events.filter((e) => e.startDate <= date && date <= lastDay(e))

/** Days in the year with at least one journal entry, for the year grid. */
export const journalDays = async (year: number, db: KaizenDB = shared) =>
  new Set(
    (await db.journal.where('date').between(`${year}-01-01`, `${year}-12-31`, true, true).filter((e) => !e.deletedAt).toArray())
      .map((e) => e.date),
  )

/** What happened on a day, as counts: journal entries, habits done, and that day's goals. */
export async function daySummary(date: DateKey, db: KaizenDB = shared) {
  const [entries, habits, goals] = await Promise.all([
    db.journal.where('date').equals(date).filter((e) => !e.deletedAt).count(),
    db.habitCompletions.where('date').equals(date).filter((c) => !c.deletedAt).count(),
    db.tasks.where('date').equals(date).filter((t) => t.kind === 'daily-goal' && !t.deletedAt).toArray(),
  ])
  return { entries, habits, goals: goals.length, goalsDone: goals.filter((g) => g.done).length }
}

// Active goals' target dates show beside events (DECISIONS.md, Phase 4).
export const useYear = (year: number) =>
  useLiveQuery(
    async () => ({ events: await eventsInYear(year), journal: await journalDays(year), goals: await goalTargets(`${year}-01-01`, `${year}-12-31`) }),
    [year],
  )
export const useUpcoming = (today: DateKey) =>
  useLiveQuery(async () => ({ events: await upcomingEvents(today), goals: await goalTargets(today, '9999-12-31') }), [today])
export const useDaySummary = (date: DateKey) => useLiveQuery(() => daySummary(date), [date])
