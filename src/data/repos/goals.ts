import { useLiveQuery } from 'dexie-react-hooks'
import { db as shared, type KaizenDB } from '../db'
import { DATE_KEY } from '../dates'
import { makeRepo } from '../repo'
import type { DateKey, Goal } from '../types'
import { MAX_GOALS, writeSlots, type Box } from './dailyGoals'

/** Annual goals and up to three weekly priorities (stored in `tasks`), see DECISIONS.md, Phase 4. */
export const STATUSES: { id: Goal['status']; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
  { id: 'dropped', label: 'Dropped' },
]

export type GoalInput = Pick<Goal, 'title' | 'description' | 'category' | 'year' | 'targetDate' | 'status' | 'progress'>


/** Checks and tidies a goal: a title, a real year, a known status, progress 0–100 and an optional real date. */
function clean(input: GoalInput): GoalInput {
  const title = input.title.trim()
  if (!title) throw new Error('Name the goal.')
  if (!Number.isInteger(input.year) || input.year < 2000 || input.year > 2100) throw new Error('Choose a year.')
  if (!STATUSES.some((s) => s.id === input.status)) throw new Error('Choose a status.')
  if (!(input.progress >= 0 && input.progress <= 100)) throw new Error('Progress runs from 0 to 100.')
  if (input.targetDate && !DATE_KEY.test(input.targetDate)) throw new Error('Choose a real target date.')
  return {
    title,
    description: input.description?.trim() || undefined,
    category: input.category?.trim() || undefined,
    year: input.year,
    targetDate: input.targetDate || undefined,
    status: input.status,
    progress: Math.round(input.progress),
  }
}

export const addGoal = async (input: GoalInput, db: KaizenDB = shared) => makeRepo(db.goals).create(clean(input))
export const updateGoal = async (id: string, input: GoalInput, db: KaizenDB = shared) => makeRepo(db.goals).update(id, clean(input))
export const removeGoal = (id: string, db: KaizenDB = shared) => makeRepo(db.goals).remove(id)

const byTitle = (a: Goal, b: Goal) => a.title.localeCompare(b.title)

export const goalsInYear = async (year: number, db: KaizenDB = shared) =>
  (await db.goals.where('year').equals(year).filter((g) => !g.deletedAt).toArray()).sort(byTitle)
export const useGoalsInYear = (year: number) => useLiveQuery(() => goalsInYear(year), [year])

/** Every goal that isn't deleted, newest year first: for pickers and for showing a linked goal's name. */
export const allGoals = async (db: KaizenDB = shared) =>
  (await db.goals.filter((g) => !g.deletedAt).toArray()).sort((a, b) => b.year - a.year || byTitle(a, b))
export const useAllGoals = () => useLiveQuery(() => allGoals())

/** Active goals with a target date from `from` to `to`, soonest first: they show on the Year page. */
export const goalTargets = async (from: DateKey, to: DateKey, db: KaizenDB = shared) =>
  (await db.goals.filter((g) => !g.deletedAt && g.status === 'active' && !!g.targetDate && from <= g.targetDate && g.targetDate <= to).toArray())
    .sort((a, b) => a.targetDate!.localeCompare(b.targetDate!))

export const prioritiesFor = async (week: string, db: KaizenDB = shared) =>
  (await db.tasks.where('week').equals(week).filter((t) => t.kind === 'weekly-priority' && !t.deletedAt).toArray())
    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
export const usePriorities = (week: string) => useLiveQuery(() => prioritiesFor(week), [week])

/** Saves a week's three boxes (box i is slot i). All blank clears the week. Tick them with `toggleGoal`. */
export const savePriorities = (week: string, boxes: Box[], db: KaizenDB = shared) =>
  db.transaction('rw', db.tasks, async () => {
    if (boxes.length > MAX_GOALS) throw new Error(`At most ${MAX_GOALS} priorities.`)
    await writeSlots(await prioritiesFor(week, db), boxes, { kind: 'weekly-priority', week }, db)
  })
