import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

import { changeUser, newUser, open, password, signUp } from './helpers'

test('keeps the settings and the language in the account', async ({ page, browser }) => {
  const username = await signUp(page, 'ada')
  await open(page, '/settings')
  await page.getByLabel('Większy tekst czatu').check()
  await expect(page.getByText('Zapisano.')).toBeVisible()
  const saved = page.waitForResponse('**/users/me/settings')
  await page.getByRole('banner').getByLabel('Język').selectOption('English')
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
  await expect(elsewhere.getByRole('banner').getByLabel('Language')).toHaveValue('en')
  expect(problems).toEqual([])
})

test('changes the settings and the language together with the user', async ({ page, browser }) => {
  const setLanguage = async (page: Page, language: string) => {
    const saved = page.waitForResponse('**/users/me/settings')
    await page.locator('header select').selectOption(language)
    await saved
  }
  const { page: elsewhere, username: other } = await newUser(browser, 'ola')
  await open(elsewhere, '/settings')
  await elsewhere.getByLabel('Powiadomienia o transmisjach').uncheck()
  await expect(elsewhere.getByText('Zapisano.')).toBeVisible()
  await setLanguage(elsewhere, 'en')

  const username = await signUp(page, 'ada')
  await open(page, '/settings')
  await page.getByLabel('Większy tekst czatu').check()
  await expect(page.getByText('Zapisano.')).toBeVisible()
  await setLanguage(page, 'en')
  await setLanguage(page, 'pl')

  const openSettings = async () => {
    await page.locator('header .profile').click()
    await page.getByRole('main').locator('a[href="/settings"]').click()
  }
  await changeUser(page, other)
  await openSettings()
  await expect(page.getByRole('heading', { name: 'Notifications and chat' })).toBeVisible()
  await expect(page.locator('#chatLarge')).not.toBeChecked()
  await expect(page.locator('#notifiesStreams')).not.toBeChecked()

  await changeUser(page, username)
  await openSettings()
  await expect(page.getByRole('heading', { name: 'Powiadomienia i czat' })).toBeVisible()
  await expect(page.locator('#chatLarge')).toBeChecked()
  await expect(page.locator('#notifiesStreams')).toBeChecked()
})
