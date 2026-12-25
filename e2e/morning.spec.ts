import { expect, test, type Page } from '@playwright/test'
import { AFFIRMATIONS } from '../src/features/morning/content'
// This file uses the plain test (not ./fixtures), because it tests the splash itself.

const splash = (page: Page) => page.getByRole('button', { name: /Tap to continue/ })
const shownIndex = (page: Page) => page.evaluate(() => localStorage.getItem('kaizen.affirmation.last'))
const setVisible = (page: Page, visible: boolean) =>
  page.evaluate((v) => {
    Object.defineProperty(document, 'visibilityState', { value: v ? 'visible' : 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, visible)

test('an affirmation greets each opening, a tap skips it, and it never repeats', async ({ page }) => {
  await page.goto('./#/today')
  await expect(splash(page)).toBeVisible()
  await expect(splash(page)).not.toContainText('Marcus Aurelius')
  await expect(splash(page).locator('img')).toHaveAttribute('src', /\/photos\/(morning|day|evening)-[a-z-]+\.webp$/)
  const first = await shownIndex(page)
  await splash(page).click()
  await expect(splash(page)).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  await page.reload()
  await expect(splash(page)).toBeVisible()
  expect(await shownIndex(page)).not.toBe(first)
})

test('it leaves by itself, and comes back only after 30 minutes away', async ({ page }) => {
  await page.clock.install()
  await page.goto('./#/today')
  await expect(splash(page)).toBeVisible()
  await page.clock.runFor(10_000) // the longest affirmation stays about 9 s (ink-in second included)
  await expect(splash(page)).toHaveCount(0)

  await setVisible(page, false)
  await page.clock.runFor('10:00')
  await setVisible(page, true)
  await expect(splash(page)).toHaveCount(0)

  await setVisible(page, false)
  await page.clock.runFor('31:00')
  await setVisible(page, true)
  await expect(splash(page)).toBeVisible()
})

test('never covers Settings, where restores happen', async ({ page }) => {
  await page.goto('./#/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(splash(page)).toHaveCount(0)
})

test('morning pages: all affirmations, and a 7 Habits idea added as a habit', async ({ page }) => {
  await page.goto('./#/settings') // no splash here
  await page.goto('./#/affirmations')
  await expect(page.locator('main ol > li')).toHaveCount(AFFIRMATIONS.length)

  await page.goto('./#/seven-habits')
  const habit7 = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Sharpen the saw' }) })
  await habit7.getByRole('button', { name: 'Add a habit' }).click()
  await expect(habit7.getByLabel('Name')).toHaveValue('Daily time for body, mind and spirit')
  await habit7.getByRole('button', { name: 'Save' }).click()
  await expect(habit7.getByRole('status')).toHaveText('Added to Habits.')
  await habit7.getByRole('link', { name: 'Habits' }).click()
  await expect(page.getByRole('button', { name: 'Edit Daily time for body, mind and spirit' })).toBeVisible()
})
