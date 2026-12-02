import { expect, test, type Page } from '@playwright/test'

// January 2030: the 7th is a Monday. Local time.
const at = (day: number, hour: number) => new Date(2030, 0, day, hour)
const card = (page: Page, title: string) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })
// The app re-reads the clock when it comes back to the front.
const returnToApp = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

test('plan tonight, tick tomorrow, close in the evening', async ({ page }) => {
  await page.clock.install({ time: at(7, 18) })
  await page.goto('./#/today')

  // Evening: plan tomorrow, with the real date. A half-typed goal survives a reload.
  const plan = card(page, 'Plan for Tuesday, Jan 8')
  await plan.getByLabel('Goal 1').fill('Walk')
  await page.reload()
  await expect(plan.getByLabel('Goal 1')).toHaveValue('Walk')
  await plan.getByLabel('Goal 2').fill('Read')
  await plan.getByRole('button', { name: 'Save goals' }).click()
  await expect(plan.getByRole('status')).toHaveText('Saved.')
  await expect(plan.getByRole('button', { name: 'Walk' })).toBeVisible()

  // Next morning: the goals come first, can be ticked, and there's no closing yet.
  await page.clock.setSystemTime(at(8, 9))
  await returnToApp(page)
  const today = card(page, 'Today’s goals')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Today’s goals')
  await today.getByRole('button', { name: 'Walk' }).click()
  await expect(today.getByRole('button', { name: 'Walk' })).toHaveAttribute('aria-pressed', 'true')
  await expect(today.getByRole('button', { name: 'Close the day' })).toHaveCount(0)
  await expect(card(page, 'Plan for Wednesday, Jan 9')).toHaveCount(0)

  // Editable until closed.
  await today.getByRole('button', { name: 'Edit' }).click()
  await today.getByLabel('Goal 2').fill('Read a chapter')
  await today.getByRole('button', { name: 'Save goals' }).click()
  await expect(today.getByRole('button', { name: 'Read a chapter' })).toHaveAttribute('aria-pressed', 'false')

  // Evening: closing comes above tomorrow's plan.
  await page.clock.setSystemTime(at(8, 21))
  await returnToApp(page)
  await expect(card(page, 'Plan for Wednesday, Jan 9')).toBeVisible()
  const headings = await page.getByRole('heading', { level: 2 }).allTextContents()
  expect(headings.indexOf('Today’s goals')).toBeLessThan(headings.indexOf('Plan for Wednesday, Jan 9'))
  await today.getByRole('button', { name: 'Close the day' }).click()
  await today.getByLabel('What got in the way of “Read a chapter”?').fill('Late meeting')
  await today.getByRole('button', { name: 'Close the day' }).click()
  await expect(today).toContainText('Day closed: 1 of 2 done.')
  await expect(today).toContainText('In the way: Late meeting')
  await page.reload()
  await expect(card(page, 'Today’s goals')).toContainText('Not done: Read a chapter')
})

test('an unanswered day stays answerable, and an evening reflection links to planning', async ({ page }) => {
  await page.clock.install({ time: at(7, 20) })
  await page.goto('./#/today')
  await card(page, 'Plan for Tuesday, Jan 8').getByLabel('Goal 1').fill('Walk')
  await page.getByRole('button', { name: 'Save goals' }).click()

  // Two days later, in the daytime, the 8th was never closed: it waits, it isn't marked missed.
  await page.clock.setSystemTime(at(10, 10))
  await returnToApp(page)
  const old = card(page, 'Goals for Tuesday, Jan 8')
  await expect(old.getByRole('button', { name: 'Walk' })).toHaveAttribute('aria-pressed', 'false')
  await old.getByRole('button', { name: 'Close the day' }).click()
  await old.getByRole('button', { name: 'Close the day' }).click()
  await expect(old).toHaveCount(0)

  // After midnight, the evening reflection still offers tonight's plan for the day that just started.
  await page.clock.setSystemTime(at(11, 0))
  await page.goto('./#/journal')
  await page.getByRole('radio', { name: 'Evening reflection' }).click()
  await page.getByLabel('What am I grateful for?').fill('Quiet coffee')
  await page.getByRole('button', { name: 'Save entry' }).click()
  await page.getByRole('link', { name: 'Plan tomorrow' }).click()
  await expect(card(page, 'Plan for Friday, Jan 11')).toBeVisible()
})
