import { expect, test, type Page } from './fixtures'

// Monday 7 January 2030, local time.
const day = (page: Page, label: string) => page.getByRole('button', { name: new RegExp(`^${label}`) })

test('plan a trip on the year, see it coming up, edit it, delete it', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 7, 9) })
  await page.goto('./#/calendar')
  await expect(page.getByText('Nothing planned yet.')).toBeVisible()
  await expect(day(page, 'Monday, January 7')).toHaveAccessibleName('Monday, January 7, today')

  // Add from the top: a trip across two days.
  await page.getByRole('button', { name: 'Event' }).click()
  await page.getByLabel('Name').fill('Lake weekend')
  await page.getByRole('radio', { name: 'Trip' }).click()
  await page.getByLabel('Starts').fill('2030-01-12')
  await page.getByLabel('Ends (optional)').fill('2030-01-13')
  await page.getByRole('button', { name: 'Save' }).click()

  // It shows as coming up, on both days, and the day opens with a confirmation.
  const detail = page.getByRole('region', { name: 'Saturday, January 12' })
  await expect(detail.getByRole('status')).toHaveText('Saved.')
  await expect(detail.getByRole('button', { name: 'Edit Lake weekend' })).toContainText('Trip · Jan 12 – Jan 13')
  await expect(page.getByRole('button', { name: /Lake weekend/ }).first()).toBeVisible()
  await expect(day(page, 'Sunday, January 13')).toHaveAccessibleName('Sunday, January 13, 1 event')
  await expect(day(page, 'Monday, January 14')).toHaveAccessibleName('Monday, January 14')

  // An end before the start is refused.
  await detail.getByRole('button', { name: 'Edit Lake weekend' }).click()
  await detail.getByLabel('Ends (optional)').fill('2030-01-10')
  await detail.getByRole('button', { name: 'Save' }).click()
  await expect(detail.getByRole('alert')).toHaveText('The end can’t be before the start.')

  // Edit survives a reload.
  await detail.getByLabel('Ends (optional)').fill('')
  await detail.getByLabel('Name').fill('Lake day')
  await detail.getByRole('button', { name: 'Save' }).click()
  await expect(detail.getByRole('button', { name: 'Edit Lake day' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: /Lake day/ })).toBeVisible()
  await expect(day(page, 'Sunday, January 13')).toHaveAccessibleName('Sunday, January 13')

  // Delete asks first.
  await page.getByRole('button', { name: /Lake day/ }).click()
  await page.getByRole('button', { name: 'Edit Lake day' }).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('Nothing planned yet.')).toBeVisible()
})

test('a day shows what was logged, and the year can change', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 7, 9) })
  await page.goto('./#/journal')
  await page.getByRole('radio', { name: 'Free write' }).click()
  await page.getByLabel('Entry', { exact: true }).fill('A quiet start')
  await page.getByRole('button', { name: 'Save entry' }).click()

  await page.goto('./#/calendar')
  const today = day(page, 'Monday, January 7')
  await expect(today).toHaveAccessibleName('Monday, January 7, today, journal written')
  await today.click()
  await expect(page.getByRole('region', { name: 'Monday, January 7' })).toContainText('1 journal entry')
  await day(page, 'Tuesday, January 8').click()
  await expect(page.getByRole('region', { name: 'Tuesday, January 8' })).not.toContainText('Nothing logged.') // future

  await page.getByRole('button', { name: 'Next year' }).click()
  await expect(page.getByRole('heading', { name: '2031' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'January 2031' })).toBeVisible()
})

test('past months of this year fold away, other years show all twelve', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 11, 2, 9) })
  await page.goto('./#/calendar')
  await expect(page.getByRole('region', { name: 'December 2030' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'January 2030' })).toBeHidden()
  await page.getByText('Earlier this year: January – November').click()
  await expect(page.getByRole('region', { name: 'January 2030' })).toBeVisible()
  await page.getByRole('button', { name: 'Previous year' }).click()
  await expect(page.getByText(/Earlier this year/)).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'January 2029' })).toBeVisible()
})
