import { addWeeks, fromDateKey, weekDays } from '../../data/dates'
import type { PriorityLine, WeekStats } from '../../data/repos/review'
import { dur } from '../../data/repos/time'

/**
 * Original prompts, after book-lessons A19 (review), C1 (what you control), A12/A17 (easy starts, what comes
 * naturally), C6 (important over urgent), C13/C8 (renewal), C9 (people), A11 (prepare ahead). Never book passages.
 */
export const QUESTIONS = [
  'What went well this week, and why did it work?',
  'What didn’t go to plan, and which part of that could you control?',
  'Which habit came easily, and which needs a smaller start or a clearer cue?',
  'Did your hours go to what matters most, or to what felt urgent? What will you protect next week?',
  'Body, mind, people, purpose: which got the least care, and how will you refill it?',
  'Who do you want to make time for next week?',
  'What can you set up now so next week starts easier?',
]

/** Today's questions, then any older wording that still has an answer. */
export const questionsFor = (answers: Record<string, string> = {}) => [
  ...QUESTIONS,
  ...Object.keys(answers).filter((q) => !QUESTIONS.includes(q)),
]

const range = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
/** e.g. `Jan 7 – 13, 2030` */
export const weekLabel = (week: string) => {
  const days = weekDays(week)
  return range.formatRange(fromDateKey(days[0]), fromDateKey(days[6]))
}

export interface Line {
  label: string
  value: string
  items?: [string, string][]
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Five rows at most: past that, the rest are added up. */
const top = (list: [string, number][]): [string, string][] => {
  const rows = list.length > 5 ? [...list.slice(0, 4), ['Everything else', list.slice(4).reduce((a, [, ms]) => a + ms, 0)] as [string, number]] : list
  return rows.map(([name, ms]) => [name, dur(ms)])
}

/** The week in a few lines. The screen and the packet both use this, so they always agree. */
export function summary(s: WeekStats): Line[] {
  const { journal: j, dailyGoals: g, time: t } = s
  const lines: Line[] = [
    { label: 'Journal', value: j.entries ? `${count(j.entries, 'entry', 'entries')} on ${count(j.days, 'day')}` : 'No entries' },
    { label: 'Daily goals', value: g.set ? `${g.done} of ${g.set} done${g.missed ? `, ${g.missed} missed` : ''}` : 'None set' },
    { label: 'Priorities', value: s.priorities.length ? `${s.priorities.filter((p) => p.done).length} of ${s.priorities.length} done` : 'None set' },
    {
      label: 'Habits',
      value: s.habits.length ? '' : 'None yet',
      items: s.habits.map((h) => [h.name, `${h.done} of ${count(h.due, h.weekly ? 'time' : 'day')}`]),
    },
    { label: 'Time tracked', value: t.total ? dur(t.total) : 'None', items: top(t.activities) },
  ]
  if (t.goals.length) lines.push({ label: 'Time toward goals', value: '', items: top(t.goals) })
  return lines
}

const bullet = (p: PriorityLine, tick: boolean) => `- ${tick ? `[${p.done ? 'x' : ' '}] ` : ''}${p.title}${p.goal ? ` (toward ${p.goal})` : ''}`

/** Markdown to keep or paste into a chat: the numbers, the answers and the priorities. Never journal text. */
export function packet(week: string, s: WeekStats, answers: Record<string, string> = {}) {
  const out = [`# Weekly review: ${weekLabel(week)}`, '', '## How it went']
  for (const l of summary(s)) {
    out.push(`- ${l.label}${l.value ? `: ${l.value}` : ''}`)
    for (const [name, value] of l.items ?? []) out.push(`  - ${name}: ${value}`)
  }
  if (s.priorities.length) out.push('', '## Priorities', ...s.priorities.map((p) => bullet(p, true)))
  const answered = questionsFor(answers).filter((q) => answers[q]?.trim())
  if (answered.length) out.push('', '## Looking back', ...answered.flatMap((q) => ['', `**${q}**`, answers[q].trim()]))
  if (s.next.length) out.push('', `## Next week (${weekLabel(addWeeks(week, 1))})`, ...s.next.map((p) => bullet(p, false)))
  return `${out.join('\n')}\n`
}
