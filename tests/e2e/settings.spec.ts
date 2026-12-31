import { expect, test } from '@playwright/test'

import { open, password, signUp } from './helpers'

test('keeps the settings and the language in the account', async ({ page, browser }) => {
  const username = await signUp(page, 'ada')
  await open(page, '/settings')
  await page.getByLabel('Większy tekst czatu').check()
  await expect(page.getByText('Zapisano.')).toBeVisible()
  const saved = page.waitForResponse('**/users/me/settings')
  await page.getByLabel('Język').selectOption('English')
  await saved
  await expect(page.getByRole('heading', { name: 'Notifications and chat' })).toBeVisible()

  // Another browser, which prefers Polish.
  const context = await browser.newContext()
  const elsewhere = await context.newPage()
  const problems: string[] = []
  elsewhere.on('console', message => message.type() === 'error' && problems.push(message.text()))
  await open(elsewhere, '/login')
  await elsewhere.getByLabel('E-mail').fill(`${username}@example.com`)
  await elsewhere.getByLabel('Hasło', { exact: true }).fill(password)
  await elsewhere.getByRole('button', { name: 'Zaloguj się' }).click()
  await elsewhere.waitForURL('/')
  await expect(elsewhere.locator('html')).toHaveAttribute('lang', 'en-GB')

  // The server knows it too, also when the cookie says something else.
  await context.addCookies([{ name: 'language', value: 'pl', url: elsewhere.url() }])
  const response = await elsewhere.goto('/settings')
  expect(await response!.text()).toContain('Notifications and chat')
  await elsewhere.waitForFunction('window.useNuxtApp?.().isHydrating === false')
  await expect(elsewhere.getByLabel('Larger chat text')).toBeChecked()
  await expect(elsewhere.getByLabel('Language')).toHaveValue('en')
  expect(problems).toEqual([])
})
