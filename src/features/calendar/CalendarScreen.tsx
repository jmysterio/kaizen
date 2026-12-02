import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { Card, Screen } from '../../components/Screen'
import { primary, quiet } from '../../components/styles'
import { fromDateKey, monthDays, toDateKey } from '../../data/dates'
import {
  CATEGORIES, addEvent, eventsOn, removeEvent, updateEvent, useDaySummary, useUpcoming, useYear,
} from '../../data/repos/calendar'
import type { CalendarEvent, DateKey } from '../../data/types'

const field =
  'min-h-11 w-full rounded-card border border-line bg-canvas px-3 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none'
// Solid, not glass: the design keeps photos out from behind the calendar grid.
const solid = 'rounded-sheet bg-surface-raised'
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

const dayName = (d: DateKey) => fromDateKey(d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
const monthName = (m: number) => new Date(2000, m, 1).toLocaleDateString(undefined, { month: 'long' })
const short = (d: DateKey) => fromDateKey(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const when = (e: CalendarEvent) => (e.endDate ? `${short(e.startDate)} – ${short(e.endDate)}` : short(e.startDate))
const kind = (e: CalendarEvent) => CATEGORIES.find((c) => c.id === e.category)?.label ?? ''
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function EventForm({ event, date, done }: { event?: CalendarEvent; date: DateKey; done: (saved?: CalendarEvent) => void }) {
  const [title, setTitle] = useState(event?.title ?? '')
  const [category, setCategory] = useState<CalendarEvent['category']>(event?.category ?? 'personal')
  const [startDate, setStart] = useState(event?.startDate ?? date)
  const [endDate, setEnd] = useState(event?.endDate ?? '')
  const [note, setNote] = useState(event?.note ?? '')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const save = async () => {
    try {
      const input = { title, category, startDate, endDate, note }
      if (event) {
        await updateEvent(event.id, input)
        done()
      } else done(await addEvent(input))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <form
      className="space-y-3"
      noValidate // our own message, not the browser's bubble (which iOS shows poorly); `min` still guides the picker
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <label className="block">
        <span className="mb-1 block text-sm text-ink-muted">Name</span>
        <input className={field} value={title} autoCapitalize="sentences" onChange={(e) => setTitle(e.target.value)} />
      </label>
      <div role="radiogroup" aria-label="Kind" className="grid grid-cols-2 gap-1 rounded-card bg-surface p-1 min-[400px]:grid-cols-4">
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.id}
            role="radio"
            aria-checked={category === c.id}
            onClick={() => setCategory(c.id)}
            className="min-h-11 rounded-[9px] text-sm text-ink-muted aria-checked:bg-canvas aria-checked:text-ink aria-checked:shadow-soft"
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-sm text-ink-muted">Starts</span>
          <input type="date" className={field} value={startDate} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-ink-muted">Ends (optional)</span>
          <input type="date" className={field} value={endDate} min={startDate} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm text-ink-muted">Note (optional)</span>
        <textarea className={`${field} py-2`} rows={2} autoCapitalize="sentences" value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-sm">{error}</p>}
      {confirming ? (
        <div className="rounded-card border border-ink-muted p-3" role="alertdialog" aria-label="Confirm delete">
          <p className="text-sm">Delete this event?</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className={primary} onClick={() => void removeEvent(event!.id).then(() => done())}>Delete</button>
            <button type="button" className={quiet} onClick={() => setConfirming(false)}>Keep</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" className={primary} disabled={!title.trim() || !startDate}>Save</button>
          <button type="button" className={quiet} onClick={() => done()}>Cancel</button>
          {event && <button type="button" className={`${quiet} ml-auto`} onClick={() => setConfirming(true)}>Delete</button>}
        </div>
      )}
    </form>
  )
}

function Month({ year, month, events, journal, today, selected, select }: {
  year: number
  month: number
  events: CalendarEvent[]
  journal: Set<DateKey>
  today: DateKey
  selected?: DateKey
  select: (d: DateKey) => void
}) {
  const { blanks, days } = monthDays(year, month)
  const name = monthName(month)
  return (
    <section aria-label={`${name} ${year}`} className={`${solid} p-3`}>
      <h3 className="mb-2 px-1 font-medium">{name}</h3>
      <div aria-hidden className="grid grid-cols-7 pb-1 text-center text-xs text-ink-muted">
        {WEEKDAYS.map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7">
        {blanks > 0 && <span style={{ gridColumn: `span ${blanks}` }} />}
        {days.map((d) => {
          const n = eventsOn(d, events).length
          const wrote = journal.has(d)
          const label = [dayName(d), d === today && 'today', n && count(n, 'event'), wrote && 'journal written'].filter(Boolean).join(', ')
          return (
            <button
              key={d}
              aria-label={label}
              aria-pressed={d === selected}
              onClick={() => select(d)}
              className={`flex h-11 flex-col items-center justify-center gap-0.5 rounded-card text-sm transition-colors duration-200 aria-pressed:bg-primary aria-pressed:text-on-primary ${d === today ? 'font-semibold ring-1 ring-inset ring-ink' : ''}`}
            >
              <span>{Number(d.slice(8))}</span>
              <span aria-hidden className="flex h-1 items-center gap-0.5">
                {n > 0 && <span className="h-1 w-3 rounded-full bg-current" />}
                {wrote && <span className="size-1 rounded-full bg-current opacity-60" />}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function DayDetail({ date, events, today, saved }: { date: DateKey; events: CalendarEvent[]; today: DateKey; saved: boolean }) {
  const summary = useDaySummary(date)
  const [editing, setEditing] = useState<string>() // an event id, or 'new'
  const list = eventsOn(date, events)
  const facts = summary
    ? [
        summary.entries > 0 && count(summary.entries, 'journal entry', 'journal entries'),
        summary.habits > 0 && `${count(summary.habits, 'habit')} done`,
        summary.goals > 0 && `goals ${summary.goalsDone} of ${summary.goals} done`,
      ].filter(Boolean)
    : null

  return (
    <section id="day-detail" aria-label={dayName(date)} className={`${solid} p-4 md:col-span-2`}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl">{dayName(date)}</h3>
        {editing !== 'new' && <button className={`${quiet} shrink-0`} onClick={() => setEditing('new')}>Add event</button>}
      </div>
      {saved && <p role="status" className="text-sm text-ink-muted">Saved.</p>}
      {editing === 'new' && (
        <div className="mt-3">
          <EventForm date={date} done={() => setEditing(undefined)} />
        </div>
      )}
      {list.length > 0 && (
        <ul className="mt-3 space-y-2">
          {list.map((e) => (
            <li key={e.id}>
              {editing === e.id ? (
                <EventForm event={e} date={date} done={() => setEditing(undefined)} />
              ) : (
                <button className="block min-h-11 w-full rounded-card border border-line p-3 text-left" aria-label={`Edit ${e.title}`} onClick={() => setEditing(e.id)}>
                  <span className="block text-xs text-ink-muted">{kind(e)} · {when(e)}</span>
                  <span className="block break-words">{e.title}</span>
                  {e.note && <span className="block whitespace-pre-wrap text-sm text-ink-muted">{e.note}</span>}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {facts && facts.length > 0 && <p className="mt-3 text-sm text-ink-muted">{facts.join(' · ')}</p>}
      {facts && !facts.length && !list.length && date <= today && <p className="mt-3 text-sm text-ink-muted">Nothing logged.</p>}
    </section>
  )
}

export function CalendarScreen() {
  const today = toDateKey()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [selected, setSelected] = useState<DateKey>()
  const [adding, setAdding] = useState(false)
  const [saved, setSaved] = useState(false)
  const data = useYear(year)
  const upcoming = useUpcoming(today)

  const select = (d: DateKey) => {
    setYear(Number(d.slice(0, 4)))
    setSelected(d)
    setSaved(false)
  }
  const changeYear = (y: number) => {
    setYear(y)
    setSelected(undefined)
  }
  // This year's past months fold away, so the current month is near the top (long lists collapse).
  const firstShown = year === Number(today.slice(0, 4)) ? fromDateKey(today).getMonth() : 0
  const months = (from: number, to: number) =>
    data &&
    Array.from({ length: to - from }, (_, i) => from + i).map((m) => (
      <Fragment key={m}>
        <Month year={year} month={m} events={data.events} journal={data.journal} today={today} selected={selected} select={select} />
        {selected && Number(selected.slice(0, 4)) === year && fromDateKey(selected).getMonth() === m && (
          <DayDetail key={selected} date={selected} events={data.events} today={today} saved={saved} />
        )}
      </Fragment>
    ))
  // Bring the chosen day into view once it's drawn (its year may still be loading).
  useEffect(() => {
    if (selected) document.getElementById('day-detail')?.scrollIntoView({ block: 'nearest' })
  }, [selected, data])

  return (
    <Screen
      title="Year"
      action={
        <button className={quiet} onClick={() => (setAdding(true), setSaved(false))}>
          <Plus size={18} strokeWidth={1.75} aria-hidden className="mr-1 inline" />
          Event
        </button>
      }
    >
      {adding && (
        <Card className="mb-6">
          <h2 className="mb-3 font-display text-xl">New event</h2>
          <EventForm
            date={selected ?? today}
            done={(e) => {
              setAdding(false)
              if (e) {
                select(e.startDate)
                setSaved(true)
              }
            }}
          />
        </Card>
      )}

      <section className="glass rounded-sheet p-4">
        <h2 className="mb-1 font-display text-xl">Coming up</h2>
        {upcoming?.length ? (
          <ul className="divide-y divide-line">
            {upcoming.map((e) => (
              <li key={e.id}>
                <button className="flex min-h-11 w-full items-baseline gap-3 py-2 text-left" onClick={() => select(e.startDate < today ? today : e.startDate)}>
                  <span className="w-28 shrink-0 text-sm text-ink-muted">{when(e)}</span>
                  <span className="min-w-0 flex-1 break-words">
                    {e.title}
                    <span className="block text-xs text-ink-muted">{kind(e)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          upcoming && <p className="text-sm text-ink-muted">Nothing planned yet. Add trips, milestones and deadlines to see them across your year.</p>
        )}
      </section>

      <div className="glass mt-6 flex items-center justify-between rounded-card px-1">
        <button aria-label="Previous year" className="grid size-11 place-items-center" onClick={() => changeYear(year - 1)}>
          <ChevronLeft size={22} strokeWidth={1.75} aria-hidden />
        </button>
        <div className="py-1 text-center">
          <h2 className="font-display text-2xl">{year}</h2>
          <p className="text-xs text-ink-muted">
            <span aria-hidden>▬</span> event · <span aria-hidden>•</span> journal entry
          </p>
        </div>
        <button aria-label="Next year" className="grid size-11 place-items-center" onClick={() => changeYear(year + 1)}>
          <ChevronRight size={22} strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      {data && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {firstShown > 0 && (
            <details open={!!selected && Number(selected.slice(0, 4)) === year && selected < today.slice(0, 8) + '01'} className="glass rounded-card px-4 md:col-span-2">
              <summary className="min-h-11 cursor-pointer content-center text-sm text-ink-muted">
                Earlier this year: January{firstShown > 1 && ` – ${monthName(firstShown - 1)}`}
              </summary>
              <div className="grid gap-4 pb-4 md:grid-cols-2">{months(0, firstShown)}</div>
            </details>
          )}
          {months(firstShown, 12)}
        </div>
      )}
    </Screen>
  )
}
