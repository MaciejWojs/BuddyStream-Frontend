import { expect, type Page, test } from '@playwright/test'

import { admin as adminEmail, newUser, open, password, signIn, signUp, streamer as streamerEmail } from './helpers'

const panel = (page: Page) => page.locator('section', { has: page.getByRole('heading', { name: 'Zablokowane konta' }) })

async function block(admin: Page, username: string) {
  await panel(admin).getByLabel('Nazwa użytkownika').fill(username)
  await panel(admin).getByRole('button', { name: 'Zablokuj konto' }).click()
  await admin.getByRole('dialog').getByRole('button', { name: 'Zablokuj konto' }).click({ delay: 2500 })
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
  await signIn(admin, adminEmail)
  await open(admin, '/settings')
  await block(admin, username)
  const unblock = admin.getByRole('button', { name: `Odblokuj konto: ${username}` })
  await expect(unblock).toBeVisible()

  await expect(user).toHaveURL('/login')
  await expect(user.getByText('To konto jest zablokowane.')).toBeVisible()
  await user.goto('/settings')
  await expect(user).toHaveURL('/login')
  await trySignIn(user, email)
  await expect(user.getByText('To konto jest zablokowane.')).toBeVisible()

  await unblock.click()
  await expect(unblock).toBeHidden()
  await signIn(user, email)
})

test('a blocked streamer goes off the air and leaves the chat', async ({ page: admin, browser }) => {
  const streamer = await (await browser.newContext()).newPage()
  await signIn(streamer, streamerEmail)
  await open(streamer, '/studio')
  const path = (await streamer.getByRole('link', { name: 'Otwórz stronę transmisji' }).getAttribute('href'))!
  const channel = (await streamer.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  await open(streamer, '/studio/live')
  await expect(streamer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()
  const { page: viewer } = await newUser(browser, 'marta')
  await open(viewer, path)
  await expect(viewer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()

  await signIn(admin, adminEmail)
  await open(admin, '/settings')
  await block(admin, channel.split('/').at(-1)!)

  await expect(viewer.getByRole('heading', { name: 'Transmisja się skończyła' })).toBeVisible()
  await expect(streamer).toHaveURL('/login')
  await expect(streamer.getByText('To konto jest zablokowane.')).toBeVisible()
})

test('an administrator cannot be blocked, and others cannot block', async ({ page, browser }) => {
  const admin = await (await browser.newContext()).newPage()
  await signIn(admin, adminEmail)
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
