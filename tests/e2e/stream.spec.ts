import { expect, test } from '@playwright/test'

import { newUser, open, signIn } from './helpers'

// A stream starts only when a picture comes, so somebody has to be live already.
const { E2E_OWNER_EMAIL = '', E2E_OWNER_PASSWORD = '' } = process.env
test.skip(!E2E_OWNER_EMAIL, 'Set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD to an account that is live')

let path: string
test.beforeEach(async ({ page }) => {
  await signIn(page, E2E_OWNER_EMAIL, E2E_OWNER_PASSWORD)
  await open(page, '/studio')
  path = (await page.getByRole('link', { name: 'Otwórz stronę transmisji' }).getAttribute('href'))!
})

test('people talk during a stream and the owner moderates', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  await Promise.all([open(owner, path), open(viewer, path)])

  // Messages of earlier runs may still be there.
  const greeting = `Dzień dobry! ${username}`
  const answer = `Już jestem ${username}`
  const field = viewer.getByRole('textbox', { name: 'Wiadomość' })
  await field.fill(greeting)
  await field.press('Enter')
  const message = owner.locator('.message', { hasText: greeting })
  await expect(message).toContainText(username)

  await message.hover()
  await message.getByRole('button', { name: 'Usuń wiadomość' }).click()
  await expect(viewer.getByText(greeting)).toBeHidden()
  await owner.getByRole('button', { name: 'Cofnij' }).click()
  await expect(viewer.getByText(greeting)).toBeVisible()

  await message.hover()
  await message.getByRole('button', { name: `Zablokuj: ${username}` }).click()
  await owner.getByRole('button', { name: 'Zablokuj', exact: true }).click()
  await expect(viewer.getByText('Moderator zablokował ci pisanie')).toBeVisible()
  await expect(field).toBeHidden()

  await owner.getByRole('button', { name: 'Cofnij' }).click()
  await field.fill(answer)
  await field.press('Enter')
  await expect(owner.locator('.message', { hasText: answer })).toBeVisible()
})

test('a viewer sees a new title at once', async ({ page: owner, browser }) => {
  const { page: viewer } = await newUser(browser, 'olek')
  await open(viewer, path)

  await open(owner, '/studio')
  const title = `Wieczorna herbata ${Date.now()}`
  await owner.getByLabel('Tytuł').fill(title)
  await owner.getByRole('button', { name: 'Zapisz' }).click()
  await expect(viewer.getByRole('heading', { name: title })).toBeVisible()
  await expect(viewer).toHaveTitle(new RegExp(title))
})
