import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { Section } from '../../components/Screen'
import { primary, quiet } from '../../components/styles'
import { fromDateKey, goalDay, isEvening, planDate, toDateKey } from '../../data/dates'
import { MAX_GOALS, closeDay, saveGoals, toggleGoal, useGoals, useLastOpenDay } from '../../data/repos/dailyGoals'
import type { DateKey, Task } from '../../data/types'

const field =
  'min-h-11 w-full rounded-card border border-line bg-canvas px-3 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none'

const dayName = (date: DateKey) => fromDateKey(date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })

// Half-typed goals are written on every keystroke, so a killed app loses nothing (same approach as the journal draft).
const DRAFT_KEY = 'kaizen.goals.draft'
const loadDraft = (date: DateKey): string[] | null => {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null')
    return d?.date === date && Array.isArray(d.boxes) ? d.boxes : null
  } catch {
    return null
  }
}
const saveDraft = (date: DateKey, boxes: string[] | null) => {
  try {
    if (boxes) localStorage.setItem(DRAFT_KEY, JSON.stringify({ date, boxes }))
    else localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Storage blocked: the draft is only in memory.
  }
}

function GoalsForm({ date, goals, done }: { date: DateKey; goals: Task[]; done: (saved: boolean) => void }) {
  const [boxes, setBoxes] = useState(
    () => loadDraft(date) ?? Array.from({ length: MAX_GOALS }, (_, i) => goals.find((g) => g.slot === i)?.title ?? ''),
  )
  const [error, setError] = useState('')
  const save = async () => {
    try {
      await saveGoals(date, boxes)
      saveDraft(date, null)
      done(true)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="space-y-2">
      {boxes.map((b, i) => (
        <input
          key={i}
          aria-label={`Goal ${i + 1}`}
          className={field}
          placeholder={i === 0 ? 'The one that matters most' : 'Optional'}
          autoCapitalize="sentences"
          value={b}
          onChange={(e) => {
            const next = boxes.map((old, j) => (j === i ? e.target.value : old))
            setBoxes(next)
            saveDraft(date, next)
          }}
        />
      ))}
      {error && <p role="alert" className="text-sm">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        {goals.length > 0 && (
          <button className={quiet} onClick={() => (saveDraft(date, null), done(false))}>Cancel</button>
        )}
        <button className={primary} disabled={!boxes.some((b) => b.trim())} onClick={() => void save()}>Save goals</button>
      </div>
    </div>
  )
}

function CloseForm({ date, goals, done }: { date: DateKey; goals: Task[]; done: () => void }) {
  const [notes, setNotes] = useState<Record<string, string>>({})
  const open = goals.filter((g) => !g.done)
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-muted">
        {open.length ? 'Anything not ticked is marked not done. That’s information, not failure.' : 'Everything is ticked.'}
      </p>
      {open.map((g) => (
        <label key={g.id} className="block">
          <span className="mb-1 block text-sm">What got in the way of “{g.title}”? <span className="text-ink-muted">Optional</span></span>
          <input
            className={field}
            autoCapitalize="sentences"
            value={notes[g.id] ?? ''}
            onChange={(e) => setNotes({ ...notes, [g.id]: e.target.value })}
          />
        </label>
      ))}
      <div className="flex justify-end gap-2">
        <button className={quiet} onClick={done}>Cancel</button>
        <button className={primary} onClick={() => void closeDay(date, notes).then(done)}>Close the day</button>
      </div>
    </div>
  )
}

const circle = 'grid size-9 shrink-0 place-items-center rounded-full border'

/** A tickable task (daily goal or weekly priority). `detail` is a quiet second line. */
export function OpenGoal({ goal, detail }: { goal: Task; detail?: string }) {
  return (
    <button aria-pressed={goal.done} onClick={() => void toggleGoal(goal.id)} className="group flex min-h-11 w-full items-center gap-3 text-left">
      <span aria-hidden className={`${circle} border-ink-muted text-on-accent transition-colors duration-200 group-aria-pressed:border-accent group-aria-pressed:bg-accent`}>
        {goal.done && <Check size={20} strokeWidth={1.75} />}
      </span>
      <span className="min-w-0 flex-1 break-words">
        {goal.title}
        {detail && <span className="block text-sm text-ink-muted">{detail}</span>}
      </span>
    </button>
  )
}

function ClosedGoal({ goal }: { goal: Task }) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <span aria-hidden className={`${circle} ${goal.done ? 'border-accent bg-accent text-on-accent' : 'border-ink-muted text-ink-muted'}`}>
        {goal.done ? <Check size={20} strokeWidth={1.75} /> : <Minus size={20} strokeWidth={1.75} />}
      </span>
      <span className="min-w-0 flex-1 break-words">
        <span className="sr-only">{goal.done ? 'Done: ' : 'Not done: '}</span>
        <span className={goal.done ? '' : 'text-ink-muted'}>{goal.title}</span>
        {goal.note && <span className="block text-sm text-ink-muted">In the way: {goal.note}</span>}
      </span>
    </div>
  )
}

/** One day's goals: tick them, edit them until the day is closed, and close the day. `plan` shows the form when empty. */
function DayGoals({ date, title, closable, plan }: { date: DateKey; title: string; closable?: boolean; plan?: boolean }) {
  const goals = useGoals(date)
  const [mode, setMode] = useState<'view' | 'edit' | 'close'>(() => (loadDraft(date) ? 'edit' : 'view'))
  const [saved, setSaved] = useState(false)
  if (!goals || (!goals.length && !plan)) return null
  const closed = goals.length > 0 && goals.every((g) => g.closedAt)
  const doneCount = goals.filter((g) => g.done).length

  let body
  if (closed) {
    body = (
      <>
        <ul className="space-y-1">{goals.map((g) => <li key={g.id}><ClosedGoal goal={g} /></li>)}</ul>
        <p className="mt-3 text-sm text-ink-muted">Day closed: {doneCount} of {goals.length} done.</p>
      </>
    )
  } else if (mode === 'edit' || !goals.length) {
    body = <GoalsForm date={date} goals={goals} done={(s) => (setSaved(s), setMode('view'))} />
  } else if (mode === 'close') {
    body = <CloseForm date={date} goals={goals} done={() => setMode('view')} />
  } else {
    body = (
      <>
        <ul className="space-y-1">{goals.map((g) => <li key={g.id}><OpenGoal goal={g} /></li>)}</ul>
        {saved && <p role="status" className="mt-2 text-sm text-ink-muted">Saved.</p>}
        <div className="mt-3 flex justify-between gap-2">
          <button className={quiet} onClick={() => (setSaved(false), setMode('edit'))}>Edit</button>
          {closable && <button className={primary} onClick={() => setMode('close')}>Close the day</button>}
        </div>
      </>
    )
  }
  return <Section title={title}>{body}</Section>
}

/** Today's goal cards, first on Today: an unanswered earlier day, the current day, then (evenings) tomorrow's plan. */
export function Goals({ now }: { now: Date }) {
  const day = goalDay(now)
  const evening = isEvening(now)
  const earlier = useLastOpenDay(day)
  const plan = planDate(now)
  return (
    <>
      {earlier && <DayGoals key={earlier} date={earlier} title={`Goals for ${dayName(earlier)}`} closable />}
      <DayGoals key={day} date={day} title={day === toDateKey(now) ? 'Today’s goals' : `Goals for ${dayName(day)}`} closable={evening} />
      {evening && <DayGoals key={plan} date={plan} title={`Plan for ${dayName(plan)}`} plan />}
    </>
  )
}
