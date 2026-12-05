import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Card, Screen } from '../../components/Screen'
import { PeriodSwitch } from '../../components/PeriodSwitch'
import { primary, quiet } from '../../components/styles'
import { fromDateKey, isoWeek } from '../../data/dates'
import { STATUSES, addGoal, removeGoal, updateGoal, useGoalsInYear } from '../../data/repos/goals'
import type { Goal } from '../../data/types'
import { Priorities } from './Priorities'

const field =
  'min-h-11 w-full rounded-card border border-line bg-canvas px-3 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none'
const label = 'mb-1 block text-sm text-ink-muted'
const short = (d: string) => fromDateKey(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

/** Add or edit a goal. `done` gets the saved goal's id, or nothing on cancel and delete. */
function GoalForm({ goal, year, done }: { goal?: Goal; year: number; done: (savedId?: string) => void }) {
  const [title, setTitle] = useState(goal?.title ?? '')
  const [description, setDescription] = useState(goal?.description ?? '')
  const [category, setCategory] = useState(goal?.category ?? '')
  const [targetDate, setTarget] = useState(goal?.targetDate ?? '')
  const [progress, setProgress] = useState(goal?.progress ?? 0)
  const [status, setStatus] = useState<Goal['status']>(goal?.status ?? 'active')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const save = async () => {
    try {
      const input = { title, description, category, targetDate, progress, status, year: goal?.year ?? year }
      if (goal) {
        await updateGoal(goal.id, input)
        done(goal.id)
      } else done((await addGoal(input)).id)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <label className="block">
        <span className={label}>Goal</span>
        <input className={field} value={title} autoCapitalize="sentences" onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block">
        <span className={label}>What does done look like? (optional)</span>
        <textarea className={`${field} py-2`} rows={3} autoCapitalize="sentences" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="block">
        <span className={label}>Role or area (optional)</span>
        <input className={field} value={category} autoCapitalize="words" placeholder="e.g. Health, Work, Family" onChange={(e) => setCategory(e.target.value)} />
      </label>
      <label className="block">
        <span className={label}>Target date (optional)</span>
        <input type="date" className={field} value={targetDate} onChange={(e) => setTarget(e.target.value)} />
      </label>
      <label className="block">
        <span className={`${label} flex justify-between`}>Progress <span className="tabular-nums text-ink">{progress}%</span></span>
        <input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="h-11 w-full accent-primary" />
      </label>
      {goal && (
        <div role="radiogroup" aria-label="Status" className="grid grid-cols-3 gap-1 rounded-card bg-surface p-1">
          {STATUSES.map((s) => (
            <button
              type="button"
              key={s.id}
              role="radio"
              aria-checked={status === s.id}
              onClick={() => setStatus(s.id)}
              className="min-h-11 rounded-[9px] text-sm text-ink-muted aria-checked:bg-canvas aria-checked:text-ink aria-checked:shadow-soft"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert" className="text-sm">{error}</p>}
      {confirming ? (
        <div className="rounded-card border border-ink-muted p-3" role="alertdialog" aria-label="Confirm delete">
          <p className="text-sm">Delete this goal? To keep it as history, choose Dropped instead.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className={primary} onClick={() => void removeGoal(goal!.id).then(() => done())}>Delete</button>
            <button type="button" className={quiet} onClick={() => setConfirming(false)}>Keep</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" className={primary} disabled={!title.trim()}>Save</button>
          <button type="button" className={quiet} onClick={() => done()}>Cancel</button>
          {goal && <button type="button" className={`${quiet} ml-auto`} onClick={() => setConfirming(true)}>Delete</button>}
        </div>
      )}
    </form>
  )
}

function GoalItem({ goal, edit }: { goal: Goal; edit: () => void }) {
  const meta = [goal.category, goal.targetDate && `by ${short(goal.targetDate)}`, goal.status !== 'active' && STATUSES.find((s) => s.id === goal.status)?.label]
    .filter(Boolean)
    .join(' · ')
  return (
    <button className="block min-h-11 w-full rounded-card border border-line p-3 text-left" aria-label={`Edit ${goal.title}`} onClick={edit}>
      {meta && <span className="block text-xs text-ink-muted">{meta}</span>}
      <span className="block break-words font-medium">{goal.title}</span>
      {goal.description && <span className="block whitespace-pre-wrap break-words text-sm text-ink-muted">{goal.description}</span>}
      <span className="mt-2 flex items-center gap-3">
        <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${goal.progress}%` }} />
        </span>
        <span className="text-xs tabular-nums text-ink-muted">{goal.progress}%</span>
      </span>
    </button>
  )
}

export function GoalsScreen() {
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [editing, setEditing] = useState<string>() // a goal id, or 'new'
  const [saved, setSaved] = useState<string>()
  const goals = useGoalsInYear(year)
  const finish = (id?: string) => (setEditing(undefined), setSaved(id))
  const active = goals?.filter((g) => g.status === 'active') ?? []
  const finished = goals?.filter((g) => g.status !== 'active') ?? []

  const list = (items: Goal[]) => (
    <ul className="space-y-2">
      {items.map((g) => (
        <li key={g.id}>
          {editing === g.id ? (
            <Card><GoalForm goal={g} year={year} done={finish} /></Card>
          ) : (
            <>
              <GoalItem goal={g} edit={() => (setSaved(undefined), setEditing(g.id))} />
              {saved === g.id && <p role="status" className="mt-1 text-sm text-ink-muted">Saved.</p>}
            </>
          )}
        </li>
      ))}
    </ul>
  )

  return (
    <Screen
      title="Goals"
      action={
        <button className={quiet} onClick={() => (setSaved(undefined), setEditing('new'))}>
          <Plus size={18} strokeWidth={1.75} aria-hidden className="mr-1 inline" />
          Goal
        </button>
      }
    >
      {editing === 'new' && (
        <Card className="mb-6">
          <h2 className="mb-3 font-display text-xl">New goal for {year}</h2>
          <GoalForm year={year} done={finish} />
        </Card>
      )}

      <PeriodSwitch label={String(year)} unit="year" step={(n) => (setYear(year + n), setEditing(undefined), setSaved(undefined))} className="mb-4" />

      {goals && (
        <section className="glass rounded-sheet p-4">
          {active.length ? list(active) : (
            <p className="text-sm text-ink-muted">
              No goals for {year} yet. Picture the end of the year going well: what would be true by then?
            </p>
          )}
          {finished.length > 0 && (
            <details open={finished.some((g) => g.id === editing || g.id === saved)} className="mt-3">
              <summary className="min-h-11 cursor-pointer content-center text-sm text-ink-muted">Done and dropped ({finished.length})</summary>
              {list(finished)}
            </details>
          )}
        </section>
      )}

      <Priorities week={isoWeek(new Date())} title="This week" onGoalsPage />
    </Screen>
  )
}
