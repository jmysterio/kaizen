import { useState } from 'react'
import { PeriodSwitch } from '../../components/PeriodSwitch'
import { Screen, Section } from '../../components/Screen'
import { shareFile } from '../../components/shareFile'
import { primary, quiet } from '../../components/styles'
import { addWeeks, fromDateKey, goalDay, isoWeek, reviewWeek } from '../../data/dates'
import { saveAnswer, useReview, useWeekStats, type WeekStats } from '../../data/repos/review'
import { Priorities } from '../goals/Priorities'
import { packet, questionsFor, summary, weekLabel, type Line } from './packet'

const field =
  'min-h-11 w-full rounded-card border border-line bg-canvas px-3 py-2 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none'

function Summary({ lines }: { lines: Line[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {lines.map((l) => (
        <li key={l.label}>
          <p className="flex justify-between gap-4">
            <span className="text-ink-muted">{l.label}</span>
            <span className="text-right tabular-nums">{l.value}</span>
          </p>
          {!!l.items?.length && (
            <ul className="mt-1 space-y-1 border-l border-line pl-3">
              {l.items.map(([name, value], i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words">{name}</span>
                  <span className="shrink-0 tabular-nums text-ink-muted">{value}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Every keystroke is saved, so closing the app mid-answer loses nothing. */
function Answers({ week, saved }: { week: string; saved: Record<string, string> }) {
  const [answers, setAnswers] = useState(saved)
  // Shown under the box being typed in, so the confirmation is where the eyes are.
  const [status, setStatus] = useState<{ question: string; text: string }>()
  const change = (question: string, answer: string) => {
    setAnswers((a) => ({ ...a, [question]: answer }))
    saveAnswer(week, question, answer).then(() => setStatus({ question, text: 'Saved.' }), (e: Error) => setStatus({ question, text: e.message }))
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted">Answers save as you type. Skip any that don’t fit this week.</p>
      {questionsFor(saved).map((q) => (
        <div key={q}>
          <label className="block">
            <span className="mb-1 block text-sm">{q}</span>
            <textarea className={field} rows={3} autoCapitalize="sentences" value={answers[q] ?? ''} onChange={(e) => change(q, e.target.value)} />
          </label>
          {status?.question === q && <p role="status" className="mt-1 text-sm text-ink-muted">{status.text}</p>}
        </div>
      ))}
    </div>
  )
}

function Packet({ week, stats, answers }: { week: string; stats: WeekStats; answers?: Record<string, string> }) {
  const [status, setStatus] = useState('')
  const text = () => packet(week, stats, answers)
  // Built and copied inside the tap: iPhone only allows the clipboard during the gesture itself.
  const copy = () => navigator.clipboard.writeText(text()).then(() => setStatus('Copied.'), () => setStatus('Couldn’t copy. Try Save as file.'))
  const save = () =>
    shareFile(new File([text()], `kaizen-review-${week}.md`, { type: 'text/markdown' }))
      .then((done) => setStatus(done ? 'Saved.' : ''), (e: Error) => setStatus(e.message))
  return (
    <>
      <p className="text-sm text-ink-muted">
        The numbers, your answers and your priorities as Markdown, to keep or to paste into a chat. Journal text stays out.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={primary} onClick={() => void copy()}>Copy packet</button>
        <button className={quiet} onClick={() => void save()}>Save as file</button>
      </div>
      <p role="status" className="mt-2 text-sm text-ink-muted">{status}</p>
    </>
  )
}

function Week({ week, name }: { week: string; name: (week: string) => string }) {
  const stats = useWeekStats(week)
  const review = useReview(week)
  if (!stats || review === undefined) return null
  const next = addWeeks(week, 1)
  return (
    <>
      <Section title="How it went"><Summary lines={summary(stats)} /></Section>
      <Priorities week={week} title="Priorities" />
      <Section title="Looking back"><Answers week={week} saved={review?.answers ?? {}} /></Section>
      <Priorities week={next} title={name(next)} />
      <Section title="Review packet"><Packet week={week} stats={stats} answers={review?.answers} /></Section>
    </>
  )
}

export function ReviewScreen() {
  const [now] = useState(() => new Date())
  const [week, setWeek] = useState(() => reviewWeek(now))
  const current = isoWeek(fromDateKey(goalDay(now)))
  const name = (w: string) =>
    ({ [addWeeks(current, -1)]: 'Last week', [current]: 'This week', [addWeeks(current, 1)]: 'Next week' })[w] ?? `Week ${Number(w.slice(-2))}`

  return (
    <Screen title="Weekly Review">
      <PeriodSwitch label={weekLabel(week)} unit="week" step={(n) => setWeek(addWeeks(week, n))} atEnd={week >= current}>
        <p className="text-xs text-ink-muted">{name(week)}</p>
      </PeriodSwitch>
      {/* A new week remounts, so its answers start from what that week saved. */}
      <Week key={week} week={week} name={name} />
    </Screen>
  )
}
