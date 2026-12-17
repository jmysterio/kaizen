import { describe, expect, it } from 'vitest'
import { AFFIRMATIONS, SEVEN_HABITS, pickAffirmation, readMs } from './content'

describe('morning pages content', () => {
  it('never shows the same affirmation twice in a row, and can reach every other one', () => {
    for (let last = 0; last < AFFIRMATIONS.length; last++) {
      const seen = new Set<number>()
      for (let k = 0; k < 1000; k++) seen.add(pickAffirmation(last, () => k / 1000))
      expect(seen.has(last)).toBe(false)
      expect(seen.size).toBe(AFFIRMATIONS.length - 1)
      expect(Math.min(...seen)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...seen)).toBeLessThan(AFFIRMATIONS.length)
    }
  })

  it('treats a missing or broken "last" as no history', () => {
    for (const last of [null, NaN, -1, 99]) {
      const seen = new Set(Array.from({ length: 1000 }, (_, k) => pickAffirmation(last, () => k / 1000)))
      expect(seen.size).toBe(AFFIRMATIONS.length)
    }
  })

  it('stays up long enough to read', () => {
    expect(readMs('Short.')).toBe(3000)
    const longest = AFFIRMATIONS.reduce((a, b) => (b.split(' ').length > a.split(' ').length ? b : a))
    expect(readMs(longest)).toBeGreaterThan(7000) // the longest, about 27 words
  })

  it('has affirmations with no blank or repeated ones, and all seven habits, numbered in order', () => {
    expect(AFFIRMATIONS.length).toBeGreaterThan(1)
    expect(AFFIRMATIONS.every((a) => a.trim().length > 0)).toBe(true)
    expect(new Set(AFFIRMATIONS).size).toBe(AFFIRMATIONS.length)
    expect(SEVEN_HABITS.flatMap((g) => g.habits.map((h) => h.n))).toEqual([1, 2, 3, 4, 5, 6, 7])
  })
})
