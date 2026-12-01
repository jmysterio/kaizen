import { expect, test } from '@playwright/test'

test('checks the laptop connection, says why it fails, and remembers the address', async ({ page }) => {
  await page.route('https://laptop.example.ts.net/hello', (route) =>
    route.fulfill({ json: { app: 'kaizen-receiver' }, headers: { 'access-control-allow-origin': '*' } }),
  )
  await page.goto('./#/settings')
  const address = page.getByLabel('Laptop address')
  const check = page.getByRole('button', { name: 'Check connection' })

  await address.fill('example.com')
  await check.click()
  await expect(page.getByText('It ends in .ts.net')).toBeVisible()

  await address.fill('laptop.example.ts.net')
  await check.click()
  await expect(page.getByText('Connected to your laptop.')).toBeVisible()

  await page.unroute('https://laptop.example.ts.net/hello')
  await page.route('https://laptop.example.ts.net/hello', (route) => route.abort())
  await page.reload()
  await expect(address).toHaveValue('https://laptop.example.ts.net')
  await check.click()
  await expect(page.getByText('Can’t reach your laptop.')).toBeVisible()
})
