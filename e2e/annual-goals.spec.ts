import { expect, test, type Page } from './fixtures'

// Monday 7 January 2030 (ISO week 2), local time.
const card = (page: Page, title: string) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })

test('set a goal, aim the week and the timer at it, see its date on the Year page, then finish it', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 7, 9) })
  await page.goto('./#/goals')
  await expect(page.getByText('No goals for 2030 yet.')).toBeVisible()

  // Add from the top, then move its progress.
  await page.getByRole('button', { name: 'Goal', exact: true }).click()
  await page.getByLabel('Goal', { exact: true }).fill('Run a 10k')
  await page.getByLabel('What does done look like? (optional)').fill('Finish without walking')
  await page.getByLabel('Target date (optional)').fill('2030-01-20')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toHaveText('Saved.')
  const item = page.getByRole('button', { name: 'Edit Run a 10k' })
  await expect(item).toContainText('0%')
  await item.click()
  await page.getByLabel(/Progress/).fill('40')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(item).toContainText('40%')

  // This week's priorities on Today, one toward the goal. Ticks survive a reload.
  await page.goto('./#/today')
  const week = card(page, 'This week')
  await week.getByRole('button', { name: 'Set priorities' }).click()
  await week.getByLabel('Priority 1').fill('Three runs')
  await week.getByLabel('Goal for priority 1').selectOption({ label: 'Toward: Run a 10k' })
  await week.getByLabel('Priority 2').fill('Call home')
  await week.getByRole('button', { name: 'Save priorities' }).click()
  await expect(week.getByRole('status')).toHaveText('Saved.')
  const runs = week.getByRole('button', { name: /Three runs/ })
  await expect(runs).toContainText('Toward: Run a 10k')
  await runs.click()
  await expect(runs).toHaveAttribute('aria-pressed', 'true') // let the write land before reloading
  await page.reload()
  await expect(runs).toHaveAttribute('aria-pressed', 'true')
  await expect(week.getByRole('button', { name: 'Call home' })).toHaveAttribute('aria-pressed', 'false')

  // Time toward the goal.
  await page.goto('./#/timer')
  await page.getByLabel('Activity').fill('Jog')
  await page.getByLabel('Goal').selectOption({ label: 'Toward: Run a 10k' })
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('p', { hasText: 'Toward: Run a 10k' })).toBeVisible() // on the running card
  await expect(page.getByLabel('Goal')).toHaveValue('') // the next start doesn't inherit it

  // The target date is coming up on the Year page, and marked on its day.
  await page.goto('./#/calendar')
  await page.getByRole('button', { name: /Run a 10k/ }).click()
  await expect(page.getByRole('region', { name: 'Sunday, January 20' }).getByRole('link')).toHaveText('Goal targetRun a 10k')
  await expect(page.getByRole('button', { name: /^Sunday, January 20/ })).toHaveAccessibleName('Sunday, January 20, 1 goal due')

  // Done goals fold away and leave the Year page.
  await page.goto('./#/goals')
  await item.click()
  await page.getByRole('radio', { name: 'Done' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('No goals for 2030 yet.')).toBeVisible()
  await expect(page.getByText('Done and dropped (1)')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Saved.')
  await page.goto('./#/calendar')
  await expect(page.getByText('Nothing planned yet.')).toBeVisible()

  // A new week starts with no priorities.
  await page.clock.setSystemTime(new Date(2030, 0, 14, 9))
  await page.goto('./#/today')
  await expect(card(page, 'This week').getByRole('button', { name: 'Set priorities' })).toBeVisible()
})

test('deleting a goal asks first', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 7, 9) })
  await page.goto('./#/goals')
  await page.getByRole('button', { name: 'Goal', exact: true }).click()
  await page.getByLabel('Goal', { exact: true }).fill('Typo')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: 'Edit Typo' }).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('No goals for 2030 yet.')).toBeVisible()
})
