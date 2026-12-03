import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addWeeks, isoWeek, reviewWeek, toDateKey, weekDays } from '../dates'
import { KaizenDB } from '../db'
import { makeRepo } from '../repo'
import { closeDay, saveGoals, toggleGoal } from './dailyGoals'
import { addGoal, prioritiesFor, savePriorities } from './goals'
import { createHabit, setCompletion } from './habits'
import { reviewFor, saveAnswer, weekStats } from './review'
import { addManualEntry } from './time'

const freshDb = () => new KaizenDB(`test-${crypto.randomUUID()}`)
const at = (d: number, h: number, m = 0) => +new Date(2030, 0, d, h, m)

describe('review weeks', () => {
  it('list an ISO week’s dates and step across year ends', () => {
    expect(weekDays('2030-W02')).toEqual(['2030-01-07', '2030-01-08', '2030-01-09', '2030-01-10', '2030-01-11', '2030-01-12', '2030-01-13'])
    expect([weekDays('2026-W53')[0], weekDays('2026-W53')[6]]).toEqual(['2026-12-28', '2027-01-03'])
    expect(weekDays('2030-W01')[0]).toBe('2029-12-31')
    expect(addWeeks('2026-W53', 1)).toBe('2027-W01')
    expect(addWeeks('2027-W01', -1)).toBe('2026-W53')
    expect(addWeeks('2030-W02', -2)).toBe('2029-W52')
    // Every day of six years lands in the week whose dates include it.
    for (let d = new Date(2026, 0, 1); d.getFullYear() < 2032; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      expect(weekDays(isoWeek(d))).toContain(toDateKey(d))
    }
  })

  it('review last week on Monday and Tuesday, this week from Wednesday', () => {
    expect(reviewWeek(new Date(2030, 0, 14, 9))).toBe('2030-W02') // Monday
    expect(reviewWeek(new Date(2030, 0, 15, 22))).toBe('2030-W02') // Tuesday
    expect(reviewWeek(new Date(2030, 0, 16, 9))).toBe('2030-W03') // Wednesday
    expect(reviewWeek(new Date(2030, 0, 20, 21))).toBe('2030-W03') // Sunday evening
    expect(reviewWeek(new Date(2030, 0, 14, 2))).toBe('2030-W02') // Monday 2 AM is still Sunday's goal day
  })
})

describe('week stats', () => {
  it('count journal days, daily goals, habits, time and priorities for one week only', async () => {
    const db = freshDb()
    const journal = makeRepo(db.journal)
    await journal.create({ date: '2030-01-07', text: 'a' })
    await journal.create({ date: '2030-01-07', text: 'b' })
    await journal.create({ date: '2030-01-08', text: 'c' })
    await journal.remove((await journal.create({ date: '2030-01-08', text: 'deleted' })).id)
    await journal.create({ date: '2030-01-14', text: 'next week' })

    await saveGoals('2030-01-07', ['Done one', 'Missed one'], db)
    const [first] = await db.tasks.where('date').equals('2030-01-07').toArray()
    await toggleGoal(first.id, db)
    await closeDay('2030-01-07', {}, db)
    await saveGoals('2030-01-09', ['Still open'], db)

    const habit = (name: string, more: object) => createHabit({ name, minimum: '1', target: '2', ...more } as never, db)
    const walk = await habit('Walk', { frequency: 'daily' })
    const stretch = await habit('Stretch', { frequency: 'custom', daysOfWeek: [1, 3] }) // Monday, Wednesday
    const gym = await habit('Gym', { frequency: 'weekly', timesPerWeek: 3 })
    await habit('Old', { frequency: 'daily', archived: true })
    for (const d of ['2030-01-07', '2030-01-09']) await setCompletion(walk.id, 'minimum', d, db)
    await setCompletion(stretch.id, 'target', '2030-01-07', db)
    await setCompletion(gym.id, 'minimum', '2030-01-08', db)

    const run = await addGoal({ title: 'Run a 10k', year: 2030, status: 'active', progress: 0 }, db)
    await addManualEntry('Read', at(7, 10), at(7, 11), undefined, db)
    await addManualEntry('Jog', at(8, 7), at(8, 7, 30), run.id, db)
    await addManualEntry('Late', at(6, 23), at(7, 1), undefined, db) // started the week before
    await addManualEntry('Read', at(14, 10), at(14, 11), undefined, db) // the week after

    await savePriorities('2030-W02', [{ title: 'Three runs', goalId: run.id }, { title: 'Call home' }], db)
    await toggleGoal((await prioritiesFor('2030-W02', db))[0].id, db)
    await savePriorities('2030-W03', [{ title: 'Rest' }], db)

    const s = await weekStats('2030-W02', new Date(2030, 0, 9, 12), db) // Wednesday noon
    expect(s.journal).toEqual({ entries: 3, days: 2 })
    expect(s.dailyGoals).toEqual({ set: 3, done: 1, missed: 1 })
    // Walk: Mon, Tue and today (done). Stretch: Monday only, as Wednesday isn't over. Old: archived, quiet week.
    expect(s.habits).toEqual([
      { name: 'Walk', done: 2, due: 3, weekly: false },
      { name: 'Stretch', done: 1, due: 1, weekly: false },
      { name: 'Gym', done: 1, due: 3, weekly: true },
    ])
    expect(s.time).toEqual({ total: 90 * 60_000, activities: [['Read', 3_600_000], ['Jog', 1_800_000]], goals: [['Run a 10k', 1_800_000]] })
    expect(s.priorities).toEqual([{ title: 'Three runs', done: true, goal: 'Run a 10k' }, { title: 'Call home', done: false, goal: undefined }])
    expect(s.next).toEqual([{ title: 'Rest', done: false, goal: undefined }])
  })
})

describe('review answers', () => {
  it('save as you type, one review per week, and a cleared answer is removed', async () => {
    const db = freshDb()
    await saveAnswer('2030-W02', 'Q1', '   ', db)
    expect(await reviewFor('2030-W02', db)).toBeNull() // nothing written yet
    await saveAnswer('2030-W02', 'Q1', 'G', db)
    await saveAnswer('2030-W02', 'Q1', 'Good week', db)
    await saveAnswer('2030-W02', 'Q2', 'Sleep', db)
    await saveAnswer('2030-W03', 'Q1', 'Other week', db)
    expect((await reviewFor('2030-W02', db))?.answers).toEqual({ Q1: 'Good week', Q2: 'Sleep' })
    await saveAnswer('2030-W02', 'Q2', '', db)
    expect((await reviewFor('2030-W02', db))?.answers).toEqual({ Q1: 'Good week' })
    expect(await db.reviews.count()).toBe(2)
    expect((await reviewFor('2030-W03', db))?.periodKey).toBe('2030-W03')
  })
})
