import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { exportBackup, importBackup, validateBackup } from '../backup'
import { goalDay, isEvening, planDate } from '../dates'
import { KaizenDB } from '../db'
import { closeDay, goalsFor, lastOpenDay, saveGoals, toggleGoal } from './dailyGoals'
import type { Task } from '../types'

const freshDb = () => new KaizenDB(`test-${crypto.randomUUID()}`)
const at = (day: number, hour: number, minute = 0) => new Date(2030, 0, day, hour, minute) // January 2030, local time
const state = (g: Task) => (g.done ? 'done' : g.closedAt ? 'missed' : 'open')
const titles = async (date: string, db: KaizenDB) => (await goalsFor(date, db)).map((g) => g.title)

describe('the goal clock', () => {
  it.each([
    // now, current goal day, day being planned, evening?
    [at(7, 16, 59), '2030-01-07', '2030-01-08', false],
    [at(7, 17, 0), '2030-01-07', '2030-01-08', true],
    [at(7, 23, 59), '2030-01-07', '2030-01-08', true],
    [at(8, 0, 30), '2030-01-07', '2030-01-08', true], // after midnight: still closing the 7th, planning the day that just started
    [at(8, 3, 59), '2030-01-07', '2030-01-08', true],
    [at(8, 4, 0), '2030-01-08', '2030-01-09', false],
    [at(1, 0, 30), '2029-12-31', '2030-01-01', true], // across a year
  ])('%s', (now, day, plan, evening) => {
    expect(goalDay(now)).toBe(day)
    expect(planDate(now)).toBe(plan)
    expect(isEvening(now)).toBe(evening)
  })
})

describe('daily goals', () => {
  it('keeps up to three, in box order, and needs at least one', async () => {
    const db = freshDb()
    await expect(saveGoals('2030-01-08', ['', '  '], db)).rejects.toThrow('at least one')
    await expect(saveGoals('2030-01-08', ['a', 'b', 'c', 'd'], db)).rejects.toThrow('At most 3')
    await saveGoals('2030-01-08', ['', ' Walk ', 'Read'], db)
    expect(await titles('2030-01-08', db)).toEqual(['Walk', 'Read'])
    expect(await titles('2030-01-09', db)).toEqual([])
  })

  it('edits box by box, so clearing one box never moves a tick to another goal', async () => {
    const db = freshDb()
    await saveGoals('2030-01-08', ['Walk', 'Read', 'Call'], db)
    const [walk, read] = await goalsFor('2030-01-08', db)
    await toggleGoal(walk.id, db)
    await saveGoals('2030-01-08', ['', 'Read a chapter', 'Call'], db)
    const now = await goalsFor('2030-01-08', db)
    expect(now.map((g) => [g.title, g.done])).toEqual([['Read a chapter', false], ['Call', false]])
    expect(now[0].id).toBe(read.id)
    expect(await db.tasks.count()).toBe(3) // the cleared goal is soft-deleted, not erased
  })

  it('keeps the four states apart: not planned, open, done, missed', async () => {
    const db = freshDb()
    expect(await goalsFor('2030-01-08', db)).toEqual([]) // not planned
    await saveGoals('2030-01-08', ['Walk', 'Read'], db)
    const [walk, read] = await goalsFor('2030-01-08', db)
    expect(state(walk)).toBe('open')
    await toggleGoal(walk.id, db)
    await closeDay('2030-01-08', { [read.id]: ' Ran out of time ', [walk.id]: 'ignored for done goals' }, db)
    const [w, r] = await goalsFor('2030-01-08', db)
    expect([state(w), state(r)]).toEqual(['done', 'missed'])
    expect(r.note).toBe('Ran out of time')
    expect(w.note).toBeUndefined()
  })

  it('freezes a closed day', async () => {
    const db = freshDb()
    await saveGoals('2030-01-08', ['Walk'], db)
    await closeDay('2030-01-08', {}, db)
    const [walk] = await goalsFor('2030-01-08', db)
    await toggleGoal(walk.id, db)
    expect((await goalsFor('2030-01-08', db))[0].done).toBe(false)
    await expect(saveGoals('2030-01-08', ['Run'], db)).rejects.toThrow('closed')
  })

  it('finds the latest earlier day left unanswered, and never counts it as missed', async () => {
    const db = freshDb()
    await saveGoals('2030-01-05', ['Old'], db)
    await saveGoals('2030-01-06', ['Closed'], db)
    await closeDay('2030-01-06', {}, db)
    await saveGoals('2030-01-08', ['Today'], db)
    expect(await lastOpenDay('2030-01-08', db)).toBe('2030-01-05')
    expect(state((await goalsFor('2030-01-05', db))[0])).toBe('open')
    await closeDay('2030-01-05', {}, db)
    expect(await lastOpenDay('2030-01-08', db)).toBeUndefined()
  })

  it('survives a backup and restore', async () => {
    const db = freshDb()
    await saveGoals('2030-01-08', ['Walk', 'Read'], db)
    const [walk, read] = await goalsFor('2030-01-08', db)
    await toggleGoal(walk.id, db)
    await closeDay('2030-01-08', { [read.id]: 'Tired' }, db)
    const restored = freshDb()
    await importBackup(validateBackup(JSON.parse(JSON.stringify(await exportBackup(db)))), 'replace', restored)
    expect(await goalsFor('2030-01-08', restored)).toEqual(await goalsFor('2030-01-08', db))
  })
})
