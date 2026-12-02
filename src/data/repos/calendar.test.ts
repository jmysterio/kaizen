import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { monthDays } from '../dates'
import { KaizenDB } from '../db'
import {
  addEvent, daySummary, eventsInYear, eventsOn, journalDays, removeEvent, updateEvent, upcomingEvents, type EventInput,
} from './calendar'
import { saveGoals, toggleGoal, goalsFor } from './dailyGoals'
import { createEntry, removeEntry } from './journal'
import { createHabit, setCompletion } from './habits'

const freshDb = () => new KaizenDB(`test-${crypto.randomUUID()}`)
const ev = (startDate: string, endDate?: string, title = 'Trip'): EventInput => ({ title, category: 'trip', startDate, endDate })

describe('month grid', () => {
  it('starts on Monday and knows month lengths', () => {
    expect(monthDays(2030, 0).blanks).toBe(1) // 1 Jan 2030 is a Tuesday
    expect(monthDays(2029, 6).blanks).toBe(6) // 1 Jul 2029 is a Sunday
    expect(monthDays(2028, 1).days).toHaveLength(29) // leap year
    expect(monthDays(2030, 1).days.at(-1)).toBe('2030-02-28')
    expect(monthDays(2030, 11).days[0]).toBe('2030-12-01')
  })
})

describe('events', () => {
  it('checks input and tidies it', async () => {
    const db = freshDb()
    await expect(addEvent({ ...ev('2030-01-08'), title: '  ' }, db)).rejects.toThrow('name')
    await expect(addEvent(ev('2030-01-08', '2030-01-07'), db)).rejects.toThrow('before the start')
    await expect(addEvent(ev(''), db)).rejects.toThrow('start date')
    await expect(addEvent({ ...ev('2030-01-08'), category: 'party' as never }, db)).rejects.toThrow('kind')
    const e = await addEvent({ ...ev('2030-01-08', '2030-01-08', ' Trip '), note: '  ' }, db)
    expect([e.title, e.endDate, e.note]).toEqual(['Trip', undefined, undefined])
  })

  it('finds a trip across New Year in both years, on every day it covers', async () => {
    const db = freshDb()
    await addEvent(ev('2029-12-30', '2030-01-02'), db)
    await addEvent(ev('2029-06-01', undefined, 'Summer'), db)
    expect((await eventsInYear(2030, db)).map((e) => e.title)).toEqual(['Trip'])
    expect((await eventsInYear(2029, db)).map((e) => e.title)).toEqual(['Summer', 'Trip'])
    const all = await eventsInYear(2030, db)
    expect(eventsOn('2030-01-01', all)).toHaveLength(1)
    expect(eventsOn('2030-01-03', all)).toHaveLength(0)
  })

  it('edits, clears an end date, and soft-deletes', async () => {
    const db = freshDb()
    const e = await addEvent(ev('2030-01-08', '2030-01-10'), db)
    await updateEvent(e.id, { ...ev('2030-01-09'), title: 'Day trip' }, db)
    const [after] = await eventsInYear(2030, db)
    expect([after.title, after.startDate, after.endDate]).toEqual(['Day trip', '2030-01-09', undefined])
    await removeEvent(e.id, db)
    expect(await eventsInYear(2030, db)).toEqual([])
    expect(await db.events.count()).toBe(1)
  })

  it('lists what is coming up, including a trip already under way', async () => {
    const db = freshDb()
    await addEvent(ev('2030-01-01', '2030-01-03', 'Past'), db)
    await addEvent(ev('2030-01-05', '2030-01-09', 'Under way'), db)
    await addEvent(ev('2030-02-01', undefined, 'Later'), db)
    await addEvent(ev('2030-01-20', undefined, 'Soon'), db)
    expect((await upcomingEvents('2030-01-07', 5, db)).map((e) => e.title)).toEqual(['Under way', 'Soon', 'Later'])
    expect(await upcomingEvents('2030-01-07', 1, db)).toHaveLength(1)
  })
})

describe('what happened on a day', () => {
  it('counts journal entries, habits done and goals, ignoring deleted ones', async () => {
    const db = freshDb()
    const kept = await createEntry({ text: 'a' }, db) // the repo dates it today, so the test reads the date back
    const gone = await createEntry({ text: 'b' }, db)
    await removeEntry(gone.id, db)
    const habit = await createHabit({ name: 'Walk', frequency: 'daily', minimum: '5 min', target: '' }, db)
    await setCompletion(habit.id, 'minimum', kept.date, db)
    await saveGoals(kept.date, ['One', 'Two'], db)
    await toggleGoal((await goalsFor(kept.date, db))[0].id, db)
    expect(await daySummary(kept.date, db)).toEqual({ entries: 1, habits: 1, goals: 2, goalsDone: 1 })
    expect(await journalDays(Number(kept.date.slice(0, 4)), db)).toEqual(new Set([kept.date]))
  })
})
