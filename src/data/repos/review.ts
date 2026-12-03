import { useLiveQuery } from 'dexie-react-hooks'
import { db as shared, type KaizenDB } from '../db'
import { addWeeks, fromDateKey, toDateKey, weekDays } from '../dates'
import { makeRepo } from '../repo'
import type { DateKey, Goal, Habit, Task } from '../types'
import { prioritiesFor } from './goals'
import { scheduled } from './habits'
import { elapsed } from './time'

/** The Weekly Review: an honest look at one ISO week, answers saved as you type (DECISIONS.md, Phase 4b). */

export interface HabitWeek {
  name: string
  done: number
  /** Scheduled days so far (today only once done), or times per week for weekly habits. */
  due: number
  weekly: boolean
}

export interface PriorityLine {
  title: string
  done: boolean
  goal?: string
}

export interface WeekStats {
  journal: { entries: number; days: number }
  dailyGoals: { set: number; done: number; missed: number }
  habits: HabitWeek[]
  /** ms; activities and goals largest first. */
  time: { total: number; activities: [string, number][]; goals: [string, number][] }
  priorities: PriorityLine[]
  /** The following week's priorities, planned during the review. */
  next: PriorityLine[]
}

const largestFirst = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1])
const add = (m: Map<string, number>, key: string, ms: number) => m.set(key, (m.get(key) ?? 0) + ms)

/** A habit's week up to today. Null when it has nothing to measure (it didn't exist yet, or wasn't due). */
function habitWeek(h: Habit, dates: ReadonlySet<DateKey>, days: DateKey[], today: DateKey, since: DateKey): HabitWeek | null {
  const range = days.filter((d) => d >= since && d <= today)
  if (!range.length) return null
  const weekly = h.frequency === 'weekly'
  const due = weekly ? range : range.filter((d) => scheduled(h, d) && (d !== today || dates.has(d)))
  const done = due.filter((d) => dates.has(d)).length
  const r = { name: h.name, done, due: weekly ? (h.timesPerWeek ?? 1) : due.length, weekly }
  return r.due || r.done ? r : null
}

export async function weekStats(week: string, now = new Date(), db: KaizenDB = shared): Promise<WeekStats> {
  const days = weekDays(week)
  const [first, last] = [days[0], days[6]]
  const monday = fromDateKey(first)
  const end = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7)
  const today = toDateKey(now)
  const live = <T extends { deletedAt?: number }>(r: T) => !r.deletedAt

  const [journal, tasks, habits, completions, entries, goals, priorities, next] = await Promise.all([
    db.journal.where('date').between(first, last, true, true).filter(live).toArray(),
    db.tasks.where('date').between(first, last, true, true).filter((t) => live(t) && t.kind === 'daily-goal').toArray(),
    makeRepo(db.habits).all(),
    db.habitCompletions.filter(live).toArray(),
    db.timeEntries.where('startedAt').between(+monday, +end, true, false).filter(live).toArray(),
    makeRepo(db.goals).all(),
    prioritiesFor(week, db),
    prioritiesFor(addWeeks(week, 1), db),
  ])

  const goalTitle = new Map(goals.map((g: Goal) => [g.id, g.title]))
  const line = (t: Task): PriorityLine => ({ title: t.title, done: t.done, goal: t.goalId && goalTitle.get(t.goalId) })

  const activities = new Map<string, number>()
  const toward = new Map<string, number>()
  for (const e of entries) {
    const ms = elapsed(e, +now)
    add(activities, e.activity, ms)
    const goal = e.goalId && goalTitle.get(e.goalId)
    if (goal) add(toward, goal, ms)
  }

  return {
    journal: { entries: journal.length, days: new Set(journal.map((e) => e.date)).size },
    dailyGoals: {
      set: tasks.length,
      done: tasks.filter((t) => t.done).length,
      missed: tasks.filter((t) => t.closedAt && !t.done).length,
    },
    habits: habits
      .sort((a, b) => a.order - b.order)
      .flatMap((h) => {
        const dates = new Set(completions.filter((c) => c.habitId === h.id).map((c) => c.date))
        if (h.archived && !days.some((d) => dates.has(d))) return []
        const since = [toDateKey(new Date(h.createdAt)), ...dates].sort()[0]
        return habitWeek(h, dates, days, today, since) ?? []
      }),
    time: {
      total: [...activities.values()].reduce((a, b) => a + b, 0),
      activities: largestFirst(activities),
      goals: largestFirst(toward),
    },
    priorities: priorities.map(line),
    next: next.map(line),
  }
}

export const useWeekStats = (week: string) => useLiveQuery(() => weekStats(week), [week])

/** The saved review for a week, or null when there is none yet. */
export const reviewFor = async (week: string, db: KaizenDB = shared) =>
  (await db.reviews.where('[period+periodKey]').equals(['week', week]).filter((r) => !r.deletedAt).first()) ?? null
export const useReview = (week: string) => useLiveQuery(() => reviewFor(week), [week])

/**
 * Saves one answer, keyed by the question's wording so a later rewording never relabels old answers.
 * A blank answer is removed; the first answer creates the week's review.
 */
export const saveAnswer = (week: string, question: string, answer: string, db: KaizenDB = shared) =>
  db.transaction('rw', db.reviews, async () => {
    const review = await reviewFor(week, db)
    const answers = { ...review?.answers }
    if (answer.trim()) answers[question] = answer
    else delete answers[question]
    if (review) await makeRepo(db.reviews).update(review.id, { answers })
    else if (answer.trim()) await makeRepo(db.reviews).create({ period: 'week', periodKey: week, answers })
  })
