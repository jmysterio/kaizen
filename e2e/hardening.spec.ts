import { readFile } from 'node:fs/promises'
import { devices, expect, test } from './fixtures'

const FIRST = 'What went well this week, and why did it work?'

test('a backup made by the app restores into a fresh install', async ({ page, browser }, info) => {
  await page.goto('./#/journal')
  await page.getByRole('radio', { name: 'Free write' }).click()
  await page.getByLabel('Entry', { exact: true }).fill('Round trip entry')
  await page.getByRole('button', { name: 'Save entry' }).click()
  await page.goto('./#/habits')
  await page.getByRole('button', { name: 'New' }).click()
  await page.getByLabel('Name').fill('Stretch')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.goto('./#/goals')
  await page.getByRole('button', { name: 'Goal', exact: true }).click()
  await page.getByLabel('Goal', { exact: true }).fill('Learn to swim')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.goto('./#/review')
  await page.getByLabel(FIRST).fill('A good week')
  await expect(page.getByText('Saved.')).toBeVisible()
  await page.goto('./#/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Back up now' }).click()
  const backup = await readFile(await (await download).path())

  // A reinstall: new storage with nothing in it.
  const context = await browser.newContext({ ...devices['iPhone 15'], baseURL: info.project.use.baseURL })
  const phone = await context.newPage()
  await phone.addLocatorHandler(phone.getByRole('button', { name: /Tap to continue/ }), (splash) => splash.click())
  await phone.goto('./#/settings')
  await phone.getByTestId('restore-input').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup })
  await phone.getByRole('button', { name: 'Replace' }).click()
  await expect(phone.getByText('Restored from backup.')).toBeVisible()
  await phone.goto('./#/journal')
  await expect(phone.getByText('Round trip entry')).toBeVisible()
  await phone.goto('./#/habits')
  await expect(phone.getByRole('button', { name: 'Mark Stretch done' })).toBeVisible()
  await phone.goto('./#/goals')
  await expect(phone.getByRole('button', { name: 'Edit Learn to swim' })).toBeVisible()
  await phone.goto('./#/review')
  await expect(phone.getByLabel(FIRST)).toHaveValue('A good week')
  await context.close()
})

test('a page that crashes offers a way out instead of a blank screen', async ({ page }) => {
  // A damaged backup: a journal entry with no date.
  await page.goto('./#/settings')
  const tables = { journal: [{ id: 'broken', text: 'No date', createdAt: 1, updatedAt: 1 }] }
  await page.getByTestId('restore-input').setInputFiles({
    name: 'damaged.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ app: 'kaizen', schemaVersion: 1, exportedAt: 1, tables })),
  })
  await page.getByRole('button', { name: 'Replace' }).click()
  await expect(page.getByText('Restored from backup.')).toBeVisible()

  await page.goto('./#/journal')
  const problem = page.getByRole('alert')
  await expect(problem).toContainText('This page hit a problem')
  await expect(page.getByRole('navigation').last().getByRole('link', { name: 'Today' })).toBeVisible() // the tabs still work
  await problem.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('button', { name: 'Back up now' })).toBeVisible()
  await page.getByText('Diagnostics').click()
  await expect(page.getByText(/Cannot read properties of undefined/)).toBeVisible() // the error is kept for later
})

test('a change that fails to save says so', async ({ page }) => {
  await page.goto('./#/today')
  await expect(page.getByRole('heading', { name: 'Habits' })).toBeVisible()
  await page.evaluate(() => void Promise.reject(new Error('The disk is full.')))
  const notice = page.getByRole('alert')
  await expect(notice).toContainText('The disk is full.')
  await notice.getByRole('button', { name: 'Dismiss' }).click()
  await expect(notice).toHaveCount(0)
})
