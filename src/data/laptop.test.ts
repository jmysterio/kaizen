import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkLaptop, laptopAddress } from './laptop'

afterEach(() => vi.unstubAllGlobals())

describe('laptopAddress', () => {
  it('accepts a Tailscale address with or without https', () => {
    for (const a of ['laptop.tail1.ts.net', ' https://laptop.tail1.ts.net/ ', 'HTTPS://Laptop.tail1.ts.net/hello'])
      expect(laptopAddress(a)).toBe('https://laptop.tail1.ts.net')
  })

  it('refuses anything else', () => {
    for (const a of ['', 'http://laptop.tail1.ts.net', 'https://example.com', 'https://evil.com/.ts.net', 'https://x.ts.net.evil.com', 'https://a@x.ts.net', 'javascript://x.ts.net', 'not an address'])
      expect(laptopAddress(a), a).toBeNull()
  })
})

describe('checkLaptop', () => {
  const answer = (r: Response | Error) =>
    vi.stubGlobal('fetch', vi.fn(() => (r instanceof Error ? Promise.reject(r) : Promise.resolve(r))))

  it('connects', async () => {
    answer(Response.json({ app: 'kaizen-receiver' }))
    expect((await checkLaptop('x.ts.net')).ok).toBe(true)
  })

  it('explains each way it can fail', async () => {
    answer(new TypeError('Failed to fetch'))
    expect(await checkLaptop('x.ts.net')).toMatchObject({ ok: false, message: expect.stringContaining('Can’t reach') })
    answer(new Response('', { status: 403 }))
    expect((await checkLaptop('x.ts.net')).message).toContain('403')
    answer(Response.json({ app: 'something else' }))
    expect(await checkLaptop('x.ts.net')).toMatchObject({ ok: false, message: expect.stringContaining('not as expected') })
  })

  it('never calls out for a bad address', async () => {
    answer(Response.json({ app: 'kaizen-receiver' }))
    expect((await checkLaptop('https://example.com')).ok).toBe(false)
    expect(fetch).not.toHaveBeenCalled()
  })
})
