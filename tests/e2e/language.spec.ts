import { expect, test } from '@playwright/test'

import { open } from './helpers'

test.describe('in an English browser', () => {
  test.use({ locale: 'en-US' })

  test('the page is in English until the user chooses Polish', async ({ page }) => {
    await open(page, '/login')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB')
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()

    await page.getByLabel('Language').selectOption('Polski')
    await expect(page.getByRole('heading', { name: 'Zaloguj się' })).toBeVisible()
    await expect(page).toHaveTitle('Zaloguj się – BuddyStream')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl-PL')
    await expect(page.getByRole('heading', { name: 'Zaloguj się' })).toBeVisible()
  })
})

test.describe('in a browser with a language that is not there', () => {
  test.use({ locale: 'de-DE' })

  test('the page is in English', async ({ page }) => {
    await open(page, '/register')
    await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible()
  })
})

test.describe('before JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const [locale, lang, name, missing] of [
    ['en-US', 'en-GB', 'English', 'There is no such page'],
    ['de-DE', 'en-GB', 'English', 'There is no such page'],
    ['pl-PL', 'pl-PL', 'Polski', 'Nie ma takiej strony']
  ] as const) {
    test(`the server answers a ${locale} browser in ${name}`, async ({ browser }) => {
      const page = await browser.newPage({ locale })
      await page.goto('/login')
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('select option:checked')).toHaveText(name)
      // The error page is made in another way.
      await page.goto('/nope')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(missing)
    })
  }
})
