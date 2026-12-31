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
