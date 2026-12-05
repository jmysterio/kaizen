import { useEffect, useState } from 'react'
import { href } from '../../app/router'
import { Screen, Section } from '../../components/Screen'
import { SyncStatus } from '../../components/SyncStatus'
import { primary } from '../../components/styles'
import { toDateKey } from '../../data/dates'
import { useTodayHabits } from '../../data/repos/habits'
import { useEntries } from '../../data/repos/journal'
import { HabitRow } from '../habits/HabitsScreen'
import { Goals } from './Goals'

export function TodayScreen() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    // Read the clock again when the app comes back, so last night's screen doesn't show a new morning yesterday.
    const back = () => document.visibilityState === 'visible' && setNow(new Date())
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])
  // A new date remounts everything, so habits and journal counts read the new day too.
  return <Today key={toDateKey(now)} now={now} />
}

/** Only what today needs: the journal button, today's goals (or tomorrow's plan in the evening), and habits. */
function Today({ now }: { now: Date }) {
  const habits = useTodayHabits()?.filter((r) => r.dueToday)
  const today = toDateKey(now)
  const written = useEntries()?.filter((e) => e.date === today).length ?? 0
  const doneCount = habits?.filter((r) => r.completion).length ?? 0

  return (
    <Screen>
      <h1 className="sr-only">Today</h1>
      <a href={href('journal')} className={`${primary} mt-6 flex items-center justify-center md:mt-0`}>
        {written ? `Write another entry (${written} today)` : 'Write today’s entry'}
      </a>

      <Goals now={now} />

      <Section
        title="Habits"
        link={['habits', habits?.length ? `${doneCount} of ${habits.length}` : 'Add a habit']}
      >
        {habits && habits.length > 0 ? (
          <ul className="space-y-2">
            {habits.map((r) => (
              <li key={r.habit.id}>
                <HabitRow r={r} edit={() => (location.hash = href('habits'))} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">Small habits, done daily, compound. Start with one.</p>
        )}
      </Section>

      <div className="mt-6">
        <SyncStatus />
      </div>
    </Screen>
  )
}
