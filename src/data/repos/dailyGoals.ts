import { useLiveQuery } from 'dexie-react-hooks'
import { db as shared, type KaizenDB } from '../db'
import { makeRepo } from '../repo'
import type { DateKey, Task } from '../types'

/** Up to three goals for a day, set the evening before (DECISIONS.md, Phase 2a). Stored in `tasks`. */
export const MAX_GOALS = 3

// States: not planned (no goals), open, done, missed (closed and not done). Silence never becomes missed.
const isGoal = (t: Task) => t.kind === 'daily-goal' && !t.deletedAt

export const goalsFor = async (date: DateKey, db: KaizenDB = shared) =>
  (await db.tasks.where('date').equals(date).filter(isGoal).toArray()).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
export const useGoals = (date: DateKey, db = shared) => useLiveQuery(() => goalsFor(date, db), [date, db])

/** The latest day before `before` that has goals and was never closed, so it can still be answered. */
export const lastOpenDay = async (before: DateKey, db = shared) =>
  (await db.tasks.where('date').below(before).reverse().filter((t) => isGoal(t) && !t.closedAt).first())?.date
export const useLastOpenDay = (before: DateKey, db = shared) => useLiveQuery(() => lastOpenDay(before, db), [before, db])

/** Saves the three boxes for a day: box i is always goal slot i. A blank box removes its goal. */
export const saveGoals = (date: DateKey, boxes: string[], db = shared) =>
  db.transaction('rw', db.tasks, async () => {
    if (boxes.length > MAX_GOALS) throw new Error(`At most ${MAX_GOALS} goals.`)
    const titles = boxes.map((b) => b.trim())
    if (!titles.some(Boolean)) throw new Error('Write at least one goal.')
    const current = await goalsFor(date, db)
    if (current.some((g) => g.closedAt)) throw new Error('This day is closed.')
    await writeSlots(current, titles.map((title) => ({ title })), { kind: 'daily-goal', date }, db)
  })

/** What one box holds: daily goals use only the title, weekly priorities may point at a goal too. */
export interface Box {
  title: string
  goalId?: string
}

/** Box i is always slot i: a blank box removes that slot's task, a changed one is updated. Call inside a `tasks` transaction. */
export async function writeSlots(current: Task[], boxes: Box[], fields: Pick<Task, 'kind' | 'date' | 'week'>, db = shared) {
  const repo = makeRepo(db.tasks)
  for (let slot = 0; slot < MAX_GOALS; slot++) {
    const title = boxes[slot]?.title.trim() ?? ''
    const goalId = boxes[slot]?.goalId || undefined
    const old = current.filter((t) => t.slot === slot)
    for (const t of old.slice(title ? 1 : 0)) await repo.remove(t.id)
    if (title && !old.length) await repo.create({ ...fields, title, slot, done: false, ...(goalId && { goalId }) })
    else if (title && (old[0].title !== title || old[0].goalId !== goalId)) await repo.update(old[0].id, { title, goalId })
  }
}

/** Ticks or unticks a goal. A closed day is history and can't change. */
export const toggleGoal = (id: string, db = shared) =>
  db.transaction('rw', db.tasks, async () => {
    const g = await makeRepo(db.tasks).get(id)
    if (!g || g.closedAt) return
    await makeRepo(db.tasks).update(id, { done: !g.done })
  })

/** Closes a day: unticked goals become missed, with an optional "What got in the way?" note each. */
export const closeDay = (date: DateKey, notes: Record<string, string> = {}, db = shared) =>
  db.transaction('rw', db.tasks, async () => {
    const closedAt = Date.now()
    for (const g of await goalsFor(date, db)) {
      if (g.closedAt) continue
      const note = g.done ? '' : (notes[g.id] ?? '').trim()
      await makeRepo(db.tasks).update(g.id, note ? { closedAt, note } : { closedAt })
    }
  })
