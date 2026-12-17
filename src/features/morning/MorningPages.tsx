import { useState } from 'react'
import { href } from '../../app/router'
import { Card, Screen } from '../../components/Screen'
import { quiet } from '../../components/styles'
import { HabitForm } from '../habits/HabitsScreen'
import { AFFIRMATIONS, SEVEN_HABITS } from './content'

export function AffirmationsScreen() {
  return (
    <Screen title="Affirmations">
      <p className="glass mb-4 rounded-card p-4 text-sm text-ink-muted">
        Words to grow on. The first ten are modern paraphrases inspired by Marcus Aurelius’s <cite>Meditations</cite>,
        not his exact words. Read one slowly and pick a single idea to carry through the day.
      </p>
      <ol className="space-y-3">
        {AFFIRMATIONS.map((a, i) => (
          <li key={i}>
            <Card>
              <span className="block text-xs text-ink-muted">{i + 1}</span>
              <span className="mt-1 block font-display text-lg leading-snug">{a}</span>
            </Card>
          </li>
        ))}
      </ol>
    </Screen>
  )
}

export function SevenHabitsScreen() {
  const [adding, setAdding] = useState<string>()
  const [added, setAdded] = useState<string>()

  return (
    <Screen title="7 Habits">
      <p className="glass mb-4 rounded-card p-4 text-sm text-ink-muted">
        Short summaries of Stephen Covey’s <cite>The 7 Habits of Highly Effective People</cite>, in our own words. Add
        any idea as a habit to practise.
      </p>
      {SEVEN_HABITS.map((g) => (
        <section key={g.group} className="glass mt-6 rounded-sheet p-3">
          <h2 className="px-1 font-display text-xl">{g.group}</h2>
          <p className="mb-3 px-1 text-sm text-ink-muted">{g.note}</p>
          <ol className="space-y-3">
            {g.habits.map((h) => (
              <li key={h.name}>
                <Card>
                  <span className="block text-xs text-ink-muted">Habit {h.n}</span>
                  <h3 className="mt-1 font-display text-lg leading-snug">{h.name}</h3>
                  <p className="mt-2">{h.summary}</p>
                  <p className="mt-2 text-sm text-ink-muted">Try: {h.practice}</p>
                  {adding === h.name ? (
                    <div className="mt-4 border-t border-line pt-4">
                      <HabitForm
                        name={h.habit}
                        done={(saved) => {
                          setAdding(undefined)
                          if (saved) setAdded(h.name)
                        }}
                      />
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button className={quiet} onClick={() => (setAdded(undefined), setAdding(h.name))}>Add a habit</button>
                      {added === h.name && (
                        <p role="status" className="text-sm text-ink-muted">
                          Added to{' '}
                          <a href={href('habits')} className="inline-flex min-h-11 items-center font-medium text-ink underline underline-offset-4">
                            Habits
                          </a>
                          .
                        </p>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </Screen>
  )
}
