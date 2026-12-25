import { expect, test } from '@playwright/test'

import { open, password, signUp } from './helpers'

test('signs up, signs out and signs in again', async ({ page }) => {
  const username = await signUp(page, 'ada')
  // The server knows the user too.
  await page.reload()
  await expect(page.getByRole('link', { name: 'Twój kanał' })).toHaveAttribute('href', `/channels/${username}`)

  await open(page, '/settings')
  await page.getByRole('button', { name: 'Wyloguj się' }).click()
  await page.waitForURL('/login')

  await page.getByLabel('E-mail').fill(`${username}@example.com`)
  await page.getByLabel('Hasło', { exact: true }).fill('Inne-Dlugie-Haslo-7391!')
  await page.getByRole('button', { name: 'Zaloguj się' }).click()
  await expect(page.getByText('Nieprawidłowy e-mail lub hasło.')).toBeVisible()

  await page.getByLabel('Hasło', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()
  await page.waitForURL('/')
  await expect(page.getByRole('link', { name: 'Twój kanał' })).toBeVisible()
})

test('sends a guest to the login page', async ({ page }) => {
  await page.goto('/studio')
  await expect(page).toHaveURL('/login')
})
