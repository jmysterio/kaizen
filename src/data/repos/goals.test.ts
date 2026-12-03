import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { isoWeek } from '../dates'
import { KaizenDB } from '../db'
import { toggleGoal } from './dailyGoals'
import {
  addGoal, allGoals, goalTargets, goalsInYear, prioritiesFor, removeGoal, savePriorities, updateGoal, type GoalInput,
} from './goals'
import { addManualEntry, editEntry, startTimer } from './time'

const freshDb = () => new KaizenDB(`test-${crypto.randomUUID()}`)
const goal = (title: string, more: Partial<GoalInput> = {}): GoalInput => ({ title, year: 2030, status: 'active', progress: 0, ...more })

describe('ISO weeks', () => {
  it('start on Monday, and the year is the one holding that week’s Thursday', () => {
    const week = (y: number, m: number, d: number) => isoWeek(new Date(y, m - 1, d))
    expect(week(2026, 1, 1)).toBe('2026-W01')
    expect(week(2026, 12, 31)).toBe('2026-W53')
    expect(week(2027, 1, 3)).toBe('2026-W53') // Sunday still ends the old year's last week
    expect(week(2027, 1, 4)).toBe('2027-W01')
    expect(week(2029, 12, 31)).toBe('2030-W01') // a Monday that already belongs to next year
    expect(week(2030, 1, 7)).toBe('2030-W02')
    expect(week(2030, 3, 31)).toBe('2030-W13') // daylight-saving week in Europe and the US
  })
})

describe('goals', () => {
  it('checks input and tidies it', async () => {
    const db = freshDb()
    await expect(addGoal(goal('  '), db)).rejects.toThrow('Name')
    await expect(addGoal(goal('Run', { progress: 120 }), db)).rejects.toThrow('0 to 100')
    await expect(addGoal(goal('Run', { progress: NaN }), db)).rejects.toThrow('0 to 100')
    await expect(addGoal(goal('Run', { status: 'paused' as never }), db)).rejects.toThrow('status')
    await expect(addGoal(goal('Run', { targetDate: 'soon' }), db)).rejects.toThrow('date')
    const g = await addGoal(goal(' Run a 10k ', { description: '  ', category: ' Health ', progress: 33.4 }), db)
    expect([g.title, g.description, g.category, g.progress]).toEqual(['Run a 10k', undefined, 'Health', 33])
  })

  it('lists a year’s goals, edits, and soft-deletes', async () => {
    const db = freshDb()
    const run = await addGoal(goal('Run'), db)
    await addGoal(goal('Learn', { year: 2031 }), db)
    await updateGoal(run.id, goal('Run a 10k', { status: 'done', progress: 100 }), db)
    expect((await goalsInYear(2030, db)).map((g) => [g.title, g.status])).toEqual([['Run a 10k', 'done']])
    expect((await allGoals(db)).map((g) => g.title)).toEqual(['Learn', 'Run a 10k'])
    await removeGoal(run.id, db)
    expect(await goalsInYear(2030, db)).toEqual([])
  })

  it('puts only active goals with a target date on the Year page', async () => {
    const db = freshDb()
    await addGoal(goal('Later', { targetDate: '2030-09-01' }), db)
    await addGoal(goal('Soon', { targetDate: '2030-03-01' }), db)
    await addGoal(goal('Done', { targetDate: '2030-04-01', status: 'done' }), db)
    await addGoal(goal('No date'), db)
    expect((await goalTargets('2030-01-01', '2030-12-31', db)).map((g) => g.title)).toEqual(['Soon', 'Later'])
    expect((await goalTargets('2030-03-02', '2030-12-31', db)).map((g) => g.title)).toEqual(['Later'])
  })
})

describe('weekly priorities', () => {
  it('keeps up to three per week in their boxes, with an optional goal', async () => {
    const db = freshDb()
    const run = await addGoal(goal('Run'), db)
    await expect(savePriorities('2030-W02', [{ title: 'a' }, { title: 'b' }, { title: 'c' }, { title: 'd' }], db)).rejects.toThrow('At most 3')
    await savePriorities('2030-W02', [{ title: 'Long run', goalId: run.id }, { title: '' }, { title: 'Call home' }], db)
    await savePriorities('2030-W03', [{ title: 'Next week' }], db)
    const [first, third] = await prioritiesFor('2030-W02', db)
    expect([first.title, first.goalId, first.slot, third.title, third.slot]).toEqual(['Long run', run.id, 0, 'Call home', 2])

    // Ticks stay with their box, the goal link can be cleared, and a blank box removes its priority.
    await toggleGoal(third.id, db)
    await savePriorities('2030-W02', [{ title: 'Long run' }, { title: 'New' }, { title: 'Call home' }], db)
    const after = await prioritiesFor('2030-W02', db)
    expect(after.map((p) => [p.title, p.done, p.goalId])).toEqual([['Long run', false, undefined], ['New', false, undefined], ['Call home', true, undefined]])
    await savePriorities('2030-W02', [{ title: '' }, { title: '' }, { title: '' }], db)
    expect(await prioritiesFor('2030-W02', db)).toEqual([])
    expect(await prioritiesFor('2030-W03', db)).toHaveLength(1)
  })
})

describe('time toward a goal', () => {
  it('links a timer or a manual entry to a goal, and an edit can change or clear it', async () => {
    const db = freshDb()
    const run = await addGoal(goal('Run'), db)
    expect((await startTimer('Jog', { goalId: run.id }, db)).goalId).toBe(run.id)
    const m = await addManualEntry('Stretch', 1_000, 2_000, run.id, db)
    expect(m.goalId).toBe(run.id)
    await editEntry(m.id, 'Stretch', 1_000, 2_000, undefined, db)
    expect((await db.timeEntries.get(m.id))?.goalId).toBeUndefined()
  })
})
