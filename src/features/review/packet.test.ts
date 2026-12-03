import { describe, expect, it } from 'vitest'
import type { WeekStats } from '../../data/repos/review'
import { QUESTIONS, packet, questionsFor, summary } from './packet'

const hour = 3_600_000
const stats: WeekStats = {
  journal: { entries: 3, days: 2 },
  dailyGoals: { set: 3, done: 1, missed: 1 },
  habits: [{ name: 'Walk', done: 2, due: 3, weekly: false }, { name: 'Gym', done: 1, due: 1, weekly: true }],
  time: { total: 1.5 * hour, activities: [['Read', hour], ['Jog', hour / 2]], goals: [['Run a 10k', hour / 2]] },
  priorities: [{ title: 'Three runs', done: true, goal: 'Run a 10k' }, { title: 'Call home', done: false }],
  next: [{ title: 'Rest', done: false }],
}

describe('review packet', () => {
  it('holds the numbers, the answered questions and both weeks’ priorities', () => {
    const md = packet('2030-W02', stats, { [QUESTIONS[0]]: '  Ran three times  ', [QUESTIONS[1]]: ' ', 'An older wording?': 'Kept' })
    expect(md).toMatch(/^# Weekly review: Jan 7\s*–\s*13, 2030\n/)
    for (const line of [
      '- Journal: 3 entries on 2 days',
      '- Daily goals: 1 of 3 done, 1 missed',
      '- Priorities: 1 of 2 done',
      '- Habits\n  - Walk: 2 of 3 days\n  - Gym: 1 of 1 time',
      '- Time tracked: 1h 30m\n  - Read: 1h 0m\n  - Jog: 30m',
      '- Time toward goals\n  - Run a 10k: 30m',
      '## Priorities\n- [x] Three runs (toward Run a 10k)\n- [ ] Call home',
      `**${QUESTIONS[0]}**\nRan three times`,
      '**An older wording?**\nKept',
      '- Rest\n',
    ]) expect(md).toContain(line)
    expect(md).toMatch(/## Next week \(Jan 14\s*–\s*20, 2030\)/)
    expect(md).not.toContain(QUESTIONS[1]) // unanswered questions stay out
  })

  it('leaves out empty sections and says so in the summary', () => {
    const empty: WeekStats = {
      journal: { entries: 0, days: 0 }, dailyGoals: { set: 0, done: 0, missed: 0 }, habits: [],
      time: { total: 0, activities: [], goals: [] }, priorities: [], next: [],
    }
    const md = packet('2030-W02', empty)
    expect(md).toContain('- Journal: No entries\n- Daily goals: None set\n- Priorities: None set\n- Habits: None yet\n- Time tracked: None\n')
    expect(md).not.toMatch(/## (Priorities|Looking back|Next week)|toward goals/)
  })

  it('adds up time past the fourth activity', () => {
    const activities = ['A', 'B', 'C', 'D', 'E', 'F'].map((a, i): [string, number] => [a, (6 - i) * hour])
    const time = summary({ ...stats, time: { total: 21 * hour, activities, goals: [] } }).find((l) => l.label === 'Time tracked')
    expect(time?.items).toEqual([['A', '6h 0m'], ['B', '5h 0m'], ['C', '4h 0m'], ['D', '3h 0m'], ['Everything else', '3h 0m']])
  })

  it('shows today’s questions, then older wording that still has an answer', () => {
    expect(questionsFor({ [QUESTIONS[2]]: 'x', Old: 'y' })).toEqual([...QUESTIONS, 'Old'])
  })
})
