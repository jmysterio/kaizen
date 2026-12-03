import { test as base } from '@playwright/test'

export { devices, expect, type Page } from '@playwright/test'

/** Taps past the opening affirmation whenever it covers the page. morning.spec.ts tests the splash itself. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addLocatorHandler(page.getByRole('button', { name: /Tap to continue/ }), (splash) => splash.click())
    await provide(page)
  },
})
