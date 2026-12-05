import { expect, test } from './fixtures'
import fixture from '../src/data/__fixtures__/v1.json' with { type: 'json' }

test('shell navigates between tabs', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const tabs = page.getByRole('navigation').last()
  await tabs.getByRole('link', { name: 'Journal' }).click()
  await expect(page.getByRole('heading', { name: 'Journal' })).toBeVisible()
  await tabs.getByRole('link', { name: 'More' }).click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(tabs.getByRole('link', { name: 'More' })).toHaveAttribute('aria-current', 'page')
})

test('works offline after first load', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload() // now controlled by the service worker
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('restore a backup, then back it up again', async ({ page }) => {
  await page.goto('./#/settings')
  await page.getByTestId('restore-input').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ app: 'kaizen', schemaVersion: 1, exportedAt: Date.now(), tables: fixture })),
  })
  await page.getByRole('button', { name: 'Replace' }).click()
  await expect(page.getByRole('status')).toHaveText('Restored from backup.')

  await page.getByText('Diagnostics').click()
  await expect(page.getByTestId('count-journal')).toHaveText('2')
  await expect(page.getByTestId('count-habits')).toHaveText('1')

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Back up now' }).click()
  const file = await (await download).path()
  const saved = JSON.parse(await (await import('node:fs/promises')).readFile(file, 'utf8'))
  expect(saved.tables.journal).toHaveLength(2)
  await expect(page.getByRole('status')).toHaveText('Backup saved.')
})

test('rejects a file that is not a Kaizen backup', async ({ page }) => {
  await page.goto('./#/settings')
  await page.getByTestId('restore-input').setInputFiles({
    name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}'),
  })
  await expect(page.getByRole('status')).toHaveText('Not a Kaizen backup file.')
})

test('a chosen theme sticks across reloads, with no flash back to Automatic', async ({ page }) => {
  await page.goto('./#/settings')
  await page.getByRole('radio', { name: 'Evening' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'evening')
  await page.reload()
  // Checked before React loads the setting: the pre-paint script must already be right.
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('evening')
  await page.getByRole('radio', { name: 'Automatic' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', '')
})

test('Today is the journal button first, then the day’s goals and habits, and nothing else', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 7, 9) }) // a morning: no plan for tomorrow yet
  await page.goto('./')
  const main = page.getByRole('main')
  await expect(main.getByRole('link').first()).toHaveText('Write today’s entry')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(['Habits']) // no goals set today
  await expect(main).not.toContainText(/This week|Start a timer|Today’s question|Good morning/)
})
