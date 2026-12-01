import { createHash } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'

const ADDRESS = 'https://laptop.example.ts.net'
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' }

/** A pretend laptop: remembers what it was sent and answers like receiver/app.py. */
async function laptop(page: Page) {
  const state = { awake: true, lie: false, fewer: false, bodies: [] as string[] }
  await page.route(`${ADDRESS}/**`, async (route) => {
    if (!state.awake) return route.abort()
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors })
    if (route.request().url().endsWith('/hello')) return route.fulfill({ json: { app: 'kaizen-receiver' }, headers: cors })
    const body = route.request().postData()!
    state.bodies.push(body)
    const sha256 = state.lie ? 'wrong' : createHash('sha256').update(body, 'utf8').digest('hex')
    return route.fulfill({ json: { sha256, records: 1, fewer: state.fewer, laptopRecords: 9 }, headers: cors })
  })
  return state
}

async function connect(page: Page) {
  await page.goto('./#/settings')
  await page.getByLabel('Laptop address').fill('laptop.example.ts.net')
  await page.getByRole('button', { name: 'Check connection' }).click()
  await expect(page.getByText('Connected to your laptop.')).toBeVisible()
}

async function write(page: Page, text: string) {
  await page.goto('./#/journal')
  await page.getByRole('radio', { name: 'Free write' }).click()
  await page.getByLabel('Entry', { exact: true }).first().fill(text)
  await page.getByRole('button', { name: 'Save entry' }).click()
}

test('checks the connection, says why it fails, and remembers the address on this device only', async ({ page }) => {
  const pc = await laptop(page)
  await page.goto('./#/settings')
  await page.getByLabel('Laptop address').fill('example.com')
  await page.getByRole('button', { name: 'Check connection' }).click()
  await expect(page.getByText('It ends in .ts.net')).toBeVisible()
  await connect(page)
  await page.reload()
  await expect(page.getByLabel('Laptop address')).toHaveValue(ADDRESS)
  pc.awake = false
  await page.getByRole('button', { name: 'Check connection' }).click()
  await expect(page.getByText('Can’t reach your laptop.').first()).toBeVisible()
})

test('sends a copy after saving and says so', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  expect(pc.bodies).toHaveLength(0) // an empty phone sends nothing
  await write(page, 'Hello laptop')
  await expect(page.getByText('On this phone only')).toBeVisible()
  await expect(page.getByText(/Sent to your laptop, today at/)).toBeVisible({ timeout: 10_000 })
  expect(JSON.parse(pc.bodies.at(-1)!).tables.journal[0].text).toBe('Hello laptop')

  // Nothing changed: reopening doesn't send again, and the proof is still there.
  const sent = pc.bodies.length
  await page.reload()
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible()
  expect(pc.bodies).toHaveLength(sent)
  await page.goto('./#/today')
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible()
})

test('laptop asleep: the entry stays on the phone and goes on the next open', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  pc.awake = false
  await write(page, 'Written while it slept')
  await expect(page.getByText(/On this phone only. Can’t reach/)).toBeVisible({ timeout: 10_000 })
  await page.reload()
  await expect(page.getByRole('button', { name: /Edit entry/ })).toContainText('Written while it slept')
  pc.awake = true
  await page.reload()
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible()
  expect(pc.bodies.at(-1)).toContain('Written while it slept')
})

test('Sync now sends on demand', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  await write(page, 'One')
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible({ timeout: 10_000 })
  const sent = pc.bodies.length
  await page.goto('./#/settings')
  await page.getByRole('button', { name: 'Sync now' }).click()
  await expect.poll(() => pc.bodies.length).toBe(sent + 1)
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible()
})

test('never says sent when the laptop’s copy doesn’t match', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  pc.lie = true
  await write(page, 'Mismatch')
  await expect(page.getByText(/doesn’t match this phone/)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/Sent to your laptop/)).toHaveCount(0)
})

test('a change made while sending is not shown as sent until it is sent too', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  let release = () => {}
  const held = new Promise<void>((r) => (release = r))
  await page.route(`${ADDRESS}/sync/kaizen`, async (route) => {
    await held
    await route.fallback()
  })
  await write(page, 'First')
  await expect(page.getByText('Sending to your laptop…')).toBeVisible({ timeout: 10_000 })
  await page.getByLabel('Entry', { exact: true }).first().fill('Second')
  await page.getByRole('button', { name: 'Save entry' }).click()
  await expect(page.getByRole('button', { name: /Edit entry/ })).toHaveCount(2)
  release()
  await expect(page.getByText('On this phone only')).toBeVisible()
  await expect(page.getByText(/Sent to your laptop/)).toBeVisible({ timeout: 10_000 })
  expect(pc.bodies.at(-1)).toContain('Second')
})

test('warns when the laptop has more records than this phone', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  pc.fewer = true
  await write(page, 'After a wipe')
  await expect(page.getByText(/your laptop has 9/)).toBeVisible({ timeout: 10_000 })
})

test('turning it off stops sending', async ({ page }) => {
  const pc = await laptop(page)
  await connect(page)
  await page.getByRole('button', { name: 'Turn off' }).click()
  await write(page, 'Private')
  await page.waitForTimeout(6000)
  expect(pc.bodies).toHaveLength(0)
})
