import { expect, test } from '@playwright/test'

import { open, signUp } from './helpers'

test('a test message shows also before the first stream and then disappears', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio/chat')
  const preview = page.frameLocator('iframe')
  await expect(preview.getByRole('log')).toBeAttached()
  // The page has to be connected first.
  await expect(async () => {
    await page.getByRole('button', { name: 'Wyślij próbną wiadomość' }).click()
    await expect(preview.getByText('Tak wygląda wiadomość na czacie.').first()).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(preview.getByRole('listitem')).toHaveCount(0, { timeout: 15_000 })
})

test('the pages for OBS are in the language of the site', async ({ page }) => {
  await signUp(page, 'marta')
  for (const [path, field] of [
    ['/studio/chat', 'Adres czatu'],
    ['/studio/alerts', 'Adres alertów']
  ] as const) {
    await open(page, path)
    await expect(page.getByRole('textbox', { name: field })).toHaveValue(/\?lang=pl$/)
    const preview = page.frameLocator('iframe').locator('html')
    await expect(preview).toHaveAttribute('lang', 'pl')

    await page.getByLabel('Język').selectOption('English')
    await expect(page.locator('input[readonly]').first()).toHaveValue(/\?lang=en$/)
    await expect(preview).toHaveAttribute('lang', 'en')
    // Otherwise the next page may still open in English.
    const saved = page.waitForResponse('**/users/me/settings')
    await page.getByLabel('Language').selectOption('Polski')
    await saved
  }
})
