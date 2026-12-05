import { useState } from 'react'
import { Section } from '../../components/Screen'
import { primary, quiet } from '../../components/styles'
import { MAX_GOALS, type Box } from '../../data/repos/dailyGoals'
import { savePriorities, useAllGoals, usePriorities } from '../../data/repos/goals'
import type { Goal, Task } from '../../data/types'
import { OpenGoal } from '../today/Goals'
import { GoalSelect } from './GoalSelect'

const field =
  'min-h-11 w-full rounded-card border border-line bg-canvas px-3 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none'

function PrioritiesForm({ week, priorities, goals, done }: { week: string; priorities: Task[]; goals: Goal[]; done: (saved: boolean) => void }) {
  const [boxes, setBoxes] = useState<Box[]>(() =>
    Array.from({ length: MAX_GOALS }, (_, i) => {
      const p = priorities.find((t) => t.slot === i)
      return { title: p?.title ?? '', goalId: p?.goalId }
    }),
  )
  const [error, setError] = useState('')
  const set = (i: number, change: Partial<Box>) => setBoxes(boxes.map((b, j) => (j === i ? { ...b, ...change } : b)))
  const save = async () => {
    try {
      await savePriorities(week, boxes)
      done(true)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="space-y-3">
      {boxes.map((b, i) => (
        <div key={i} className="space-y-1">
          <input
            aria-label={`Priority ${i + 1}`}
            className={field}
            placeholder={i === 0 ? 'The one that matters most' : 'Optional'}
            autoCapitalize="sentences"
            value={b.title}
            onChange={(e) => set(i, { title: e.target.value })}
          />
          {b.title.trim() && (
            <GoalSelect
              aria-label={`Goal for priority ${i + 1}`}
              className={`${field} text-ink-muted`}
              goals={goals}
              value={b.goalId}
              onChange={(e) => set(i, { goalId: e.target.value || undefined })}
            />
          )}
        </div>
      ))}
      {error && <p role="alert" className="text-sm">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <button className={quiet} onClick={() => done(false)}>Cancel</button>
        <button className={primary} onClick={() => void save()}>Save priorities</button>
      </div>
    </div>
  )
}

/** A week's priorities (up to three, each maybe toward a goal): tick them, or set them. */
export function Priorities({ week, title, onGoalsPage }: { week: string; title: string; onGoalsPage?: boolean }) {
  const priorities = usePriorities(week)
  const goals = useAllGoals()
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  if (!priorities || !goals) return null
  const toward = (id?: string) => {
    const g = id && goals.find((x) => x.id === id)
    return g ? `Toward: ${g.title}` : undefined
  }

  let body
  if (editing) {
    body = <PrioritiesForm week={week} priorities={priorities} goals={goals} done={(s) => (setSaved(s), setEditing(false))} />
  } else if (!priorities.length) {
    body = (
      <>
        <p className="text-sm text-ink-muted">Choose up to three things that matter most, before the week fills up.</p>
        <button className={`${quiet} mt-3`} onClick={() => setEditing(true)}>Set priorities</button>
      </>
    )
  } else {
    body = (
      <>
        <ul className="space-y-1">{priorities.map((p) => <li key={p.id}><OpenGoal goal={p} detail={toward(p.goalId)} /></li>)}</ul>
        {saved && <p role="status" className="mt-2 text-sm text-ink-muted">Saved.</p>}
        <button className={`${quiet} mt-3`} onClick={() => (setSaved(false), setEditing(true))}>Edit</button>
      </>
    )
  }
  return <Section title={title} link={onGoalsPage ? undefined : ['goals', 'Goals']}>{body}</Section>
}
