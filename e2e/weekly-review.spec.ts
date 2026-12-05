import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from './fixtures'

const card = (page: Page, title: string) =>
  page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })
const FIRST = 'What went well this week, and why did it work?'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

test('review the week, answer as you type, plan next week, take the packet, and find the plan on Monday', async ({ page }) => {
  // Wednesday 9 January 2030: a week with a journal entry, a habit and some time in it.
  await page.clock.install({ time: new Date(2030, 0, 9, 9) })
  await page.goto('./#/journal')
  await page.getByRole('radio', { name: 'Free write' }).click()
  await page.getByLabel('Entry', { exact: true }).fill('Private words')
  await page.getByRole('button', { name: 'Save entry' }).click()
  await page.goto('./#/habits')
  await page.getByRole('button', { name: 'New' }).click()
  await page.getByLabel('Name').fill('Walk')
  await page.getByLabel('Minimum').fill('5 min')
  await page.getByLabel('Target', { exact: true }).fill('20 min')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: 'Mark Walk done' }).click()
  await page.goto('./#/timer')
  await page.getByRole('button', { name: 'Add entry' }).click()
  await page.getByLabel('Activity').last().fill('Reading')
  await page.getByLabel('Start').fill('2030-01-08T19:00')
  await page.getByLabel('End').fill('2030-01-08T19:30')
  await page.getByRole('button', { name: 'Save' }).click()

  // Midweek, the review opens on this week, and there's no next week to review yet.
  await page.goto('./#/review')
  await expect(page.getByRole('heading', { level: 2, name: /Jan 7\s*–\s*13, 2030/ })).toBeVisible()
  await expect(page.getByText('This week', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next week' })).toBeDisabled()
  const went = card(page, 'How it went')
  for (const text of ['1 entry on 1 day', 'Walk', '1 of 1 day', 'Reading', '30m', 'None set']) await expect(went).toContainText(text)

  // Answers save as you type and survive a reload.
  await page.getByLabel(FIRST).fill('Shipped the review')
  await expect(card(page, 'Looking back').getByRole('status')).toHaveText('Saved.')
  await page.reload()
  await expect(page.getByLabel(FIRST)).toHaveValue('Shipped the review')

  // Tick this week's priority, and plan next week.
  const priorities = card(page, 'Priorities')
  await priorities.getByRole('button', { name: 'Set priorities' }).click()
  await priorities.getByLabel('Priority 1').fill('Finish the review')
  await priorities.getByRole('button', { name: 'Save priorities' }).click()
  await priorities.getByRole('button', { name: 'Finish the review' }).click()
  await expect(went).toContainText('1 of 1 done')
  const next = card(page, 'Next week')
  await next.getByRole('button', { name: 'Set priorities' }).click()
  await next.getByLabel('Priority 1').fill('Plan the trip')
  await next.getByRole('button', { name: 'Save priorities' }).click()
  await expect(next.getByRole('status')).toHaveText('Saved.')

  // The packet: numbers, answers and priorities as Markdown, never the journal's words.
  const packet = card(page, 'Review packet')
  const download = page.waitForEvent('download')
  await packet.getByRole('button', { name: 'Save as file' }).click()
  const md = await readFile(await (await download).path(), 'utf8')
  for (const text of ['# Weekly review', '- Journal: 1 entry on 1 day', '  - Reading: 30m', '- [x] Finish the review', `**${FIRST}**\nShipped the review`, '- Plan the trip'])
    expect(md).toContain(text)
  expect(md).not.toContain('Private words')
  await packet.getByRole('button', { name: 'Copy packet' }).click()
  await expect(packet.getByRole('status')).toHaveText('Copied.')
  expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(md) // Windows' clipboard adds \r

  // Last week is its own, empty review.
  await page.getByRole('button', { name: 'Previous week' }).click()
  await expect(page.getByText('Last week', { exact: true })).toBeVisible()
  await expect(page.getByLabel(FIRST)).toHaveValue('')
  await expect(card(page, 'How it went')).toContainText('No entries')

  // Monday: the Goals page shows the plan, and the review opens on the week that just ended.
  await page.clock.setSystemTime(new Date(2030, 0, 14, 9))
  await page.goto('./#/goals')
  await expect(card(page, 'This week')).toContainText('Plan the trip')
  await page.goto('./#/review')
  await expect(page.getByRole('heading', { level: 2, name: /Jan 7\s*–\s*13, 2030/ })).toBeVisible()
  await expect(page.getByText('Last week', { exact: true })).toBeVisible()
  await expect(page.getByLabel(FIRST)).toHaveValue('Shipped the review')
  await expect(card(page, 'This week')).toContainText('Plan the trip')
})
