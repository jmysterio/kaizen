import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { importBackup, validateBackup } from './backup'
import { KaizenDB } from './db'
import { fingerprint, syncBody } from './laptopSync'
import fixture from './__fixtures__/v1.json'

const filled = async () => {
  const db = new KaizenDB(`test-${crypto.randomUUID()}`)
  await importBackup(validateBackup({ app: 'kaizen', schemaVersion: 1, exportedAt: 0, tables: fixture }), 'replace', db)
  return db
}

describe('syncBody', () => {
  it('leaves out photos, meta and the laptop address', async () => {
    const db = await filled()
    await db.settings.bulkPut([
      { key: 'photo.morning', value: 'data:image/jpeg;base64,SECRETPHOTO' },
      { key: 'laptopAddress', value: 'https://x.ts.net' },
      { key: 'theme', value: 'evening' },
    ])
    await db.meta.put({ key: 'errors', value: ['boom'] })
    const { body } = await syncBody(db)
    expect(body).not.toMatch(/SECRETPHOTO|ts\.net|boom/)
    expect(JSON.parse(body).tables.settings).toContainEqual({ key: 'theme', value: 'evening' })
  })

  it('gives the same bytes until the data changes, whatever happens in meta', async () => {
    const db = await filled()
    const first = (await syncBody(db)).body
    await db.meta.put({ key: 'laptopReceipt', value: { at: Date.now() } })
    expect((await syncBody(db)).body).toBe(first)
    await db.settings.put({ key: 'theme', value: 'day' })
    expect((await syncBody(db)).body).not.toBe(first)
  })

  it('is a valid backup that restores every record', async () => {
    const db = await filled()
    const { body, records } = await syncBody(db)
    const copy = new KaizenDB(`test-${crypto.randomUUID()}`)
    await importBackup(validateBackup(JSON.parse(body)), 'replace', copy)
    expect((await syncBody(copy)).body).toBe(body)
    expect(records).toBeGreaterThan(2)
  })

  it('counts nothing on a new phone', async () => {
    const db = new KaizenDB(`test-${crypto.randomUUID()}`)
    await db.settings.put({ key: 'theme', value: 'day' })
    expect((await syncBody(db)).records).toBe(0)
  })
})

it('fingerprint matches the laptop’s SHA-256, accents and emoji included', async () => {
  // From Python: hashlib.sha256(text.encode()).hexdigest()
  expect(await fingerprint('Café — naïve 🎸')).toBe('cf06a7aef0113093774eb4c97cde76d206b02d90ea2238fd66d747632582a08d')
})
