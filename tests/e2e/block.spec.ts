import { expect, type Page, test } from '@playwright/test'

import { newUser, open, password, signIn, signUp } from './helpers'

// Only the database can make the first administrator, and only Amazon IVS can start a stream.
const { E2E_ADMIN_EMAIL = '', E2E_STREAMER_EMAIL = '' } = process.env
test.skip(!E2E_ADMIN_EMAIL, 'Set E2E_ADMIN_EMAIL to an administrator and E2E_STREAMER_EMAIL to somebody who is live')

const panel = (page: Page) => page.locator('section', { has: page.getByRole('heading', { name: 'Zablokowane konta' }) })

async function block(admin: Page, username: string) {
  await panel(admin).getByLabel('Nazwa użytkownika').fill(username)
  await panel(admin).getByRole('button', { name: 'Zablokuj konto' }).click()
  await admin.getByRole('dialog').getByRole('button', { name: 'Zablokuj konto' }).click()
}

async function trySignIn(page: Page, email: string) {
  await open(page, '/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Hasło', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()
}

test('a blocked account is signed out and cannot sign in until it is unblocked', async ({ page: admin, browser }) => {
  const { page: user, username } = await newUser(browser, 'olek')
  const email = `${username}@example.com`
  await signIn(admin, E2E_ADMIN_EMAIL, password)
  await open(admin, '/settings')
  await block(admin, username)
  const unblock = admin.getByRole('button', { name: `Odblokuj konto: ${username}` })
  await expect(unblock).toBeVisible()

  await user.goto('/settings')
  await expect(user).toHaveURL('/login')
  await trySignIn(user, email)
  await expect(user.getByText('To konto jest zablokowane.')).toBeVisible()

  await unblock.click()
  await expect(unblock).toBeHidden()
  await signIn(user, email, password)
})

test('a blocked streamer goes off the air and leaves the chat', async ({ page: admin, browser }) => {
  const streamer = await (await browser.newContext()).newPage()
  await signIn(streamer, E2E_STREAMER_EMAIL, password)
  await open(streamer, '/studio')
  const path = (await streamer.getByRole('link', { name: 'Otwórz stronę transmisji' }).getAttribute('href'))!
  const channel = (await streamer.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  await open(streamer, '/studio/live')
  await expect(streamer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()
  const { page: viewer } = await newUser(browser, 'marta')
  await open(viewer, path)
  await expect(viewer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()

  await signIn(admin, E2E_ADMIN_EMAIL, password)
  await open(admin, '/settings')
  await block(admin, channel.split('/').at(-1)!)

  await expect(viewer.getByRole('heading', { name: 'Transmisja się skończyła' })).toBeVisible()
  await expect(streamer.getByText('Nie udało się połączyć z czatem.')).toBeVisible()
})

test('an administrator cannot be blocked, and others cannot block', async ({ page, browser }) => {
  const admin = await (await browser.newContext()).newPage()
  await signIn(admin, E2E_ADMIN_EMAIL, password)
  await open(admin, '/settings')
  const channel = (await admin.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  await block(admin, channel.split('/').at(-1)!)
  await expect(admin.getByRole('dialog').getByRole('alert')).toHaveText('Nie można zablokować administratora.')

  await signUp(page, 'ada')
  const permissions = page.waitForResponse('**/users/me/permissions')
  await open(page, '/settings')
  await permissions
  await expect(page.getByRole('heading', { name: 'To urządzenie' })).toBeVisible()
  await expect(panel(page)).toBeHidden()
})
