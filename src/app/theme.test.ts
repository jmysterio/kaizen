import { describe, expect, it } from 'vitest'
import { DEFAULT_PHOTOS, defaultPhoto, fitWithin } from '../data/repos/photos'
import { resolveTheme, themeForHour } from './theme'

describe('theme', () => {
  it('picks by time of day', () => {
    expect([0, 10, 11, 15, 16, 23].map(themeForHour)).toEqual(['morning', 'morning', 'day', 'day', 'evening', 'evening'])
  })

  it('a manual choice wins; unknown or old values fall back to Automatic', () => {
    expect(resolveTheme('evening', 8)).toBe('evening')
    expect(resolveTheme('auto', 8)).toBe('morning')
    expect(resolveTheme('dark', 20)).toBe('evening') // old System/Light/Dark setting
    expect(resolveTheme(undefined, 12)).toBe('day')
  })
})

describe('default photos', () => {
  const day = (d: number) => new Date(2027, 2, d, 9) // March, across the US DST change on the 14th

  it('keeps one picture all day and moves to the next one each day', () => {
    expect(defaultPhoto('morning', new Date(2027, 2, 1, 0, 1))).toBe(defaultPhoto('morning', new Date(2027, 2, 1, 23, 59)))
    expect(defaultPhoto('morning', day(1))).not.toBe(defaultPhoto('morning', day(2)))
  })

  it('shows every picture of a theme in turn, DST included', () => {
    for (const theme of ['morning', 'day', 'evening'] as const) {
      const n = DEFAULT_PHOTOS[theme].length
      const seen = new Set(Array.from({ length: n }, (_, i) => defaultPhoto(theme, day(12 + i))))
      expect(seen.size).toBe(n)
    }
  })
})

describe('photo sizing', () => {
  it('shrinks the long side to the max and never enlarges', () => {
    expect(fitWithin(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(3024, 4032, 1600)).toEqual({ width: 1200, height: 1600 })
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
  })
})
