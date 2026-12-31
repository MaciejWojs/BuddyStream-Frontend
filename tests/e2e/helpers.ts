import { randomBytes } from 'node:crypto'

import type { Browser, Page } from '@playwright/test'

export const password = 'Bardzo-Dlugie-Haslo-7391!'

// The accounts from `startBackend.ts`. The owner and the streamer are live. The publisher is too, but in private.
export const owner = 'owner@example.com'
export const streamer = 'streamer@example.com'
export const publisher = 'publisher@example.com'
export const admin = 'guardian@example.com'

/** Before that, a form would be sent without JavaScript. */
export async function open(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction('window.useNuxtApp?.().isHydrating === false')
}

/** Creates an account in the form. Returns its name, which no other test has. */
export async function signUp(page: Page, name: string) {
  const username = `${name}_${randomBytes(4).toString('hex')}`
  await open(page, '/register')
  await page.getByLabel('Nazwa użytkownika').fill(username)
  await page.getByLabel('E-mail').fill(`${username}@example.com`)
  await page.getByLabel('Hasło', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Załóż konto' }).click()
  await page.waitForURL('/')
  return username
}

/** Somebody with a browser of their own. */
export async function newUser(browser: Browser, name: string) {
  const page = await (await browser.newContext()).newPage()
  return { page, username: await signUp(page, name) }
}

export async function signIn(page: Page, email: string, secret = password) {
  await open(page, '/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Hasło', { exact: true }).fill(secret)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()
  await page.waitForURL('/')
}

/** In the same tab, without loading the page again, which would clear everything. Works in both languages. */
export async function changeUser(page: Page, username: string) {
  await page.getByRole('link', { name: /^(Twój kanał|Your channel)$/ }).click()
  await page.getByRole('main').locator('a[href="/settings"]').click()
  await page.getByRole('button', { name: /^(Wyloguj się|Sign out)$/ }).click()
  await page.waitForURL('/login')
  await page.getByLabel('E-mail').fill(`${username}@example.com`)
  await page.getByLabel(/^(Hasło|Password)$/).fill(password)
  await page
    .getByRole('main')
    .getByRole('button', { name: /^(Zaloguj się|Sign in)$/ })
    .click()
  await page.waitForURL('/')
}
