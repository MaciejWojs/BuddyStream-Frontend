import { expect, test } from '@playwright/test'

import { open } from './helpers'

test('the focus follows to a new page, and stays when the page is the same', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('link', { name: 'Nagrania' }).press('Enter')
  await page.waitForURL('/recordings')
  await expect(page.getByRole('main')).toBeFocused()

  const field = page.getByRole('searchbox', { name: 'Szukaj' })
  await field.fill('ada')
  await field.press('Enter')
  await page.waitForURL('/search?q=ada')
  await expect(page.getByRole('main')).toBeFocused()

  await field.fill('olek')
  await field.press('Enter')
  await page.waitForURL('/search?q=olek')
  await expect(field).toBeFocused()
})
