import { expect, type Page, test } from '@playwright/test'

import { newUser, open, signUp } from './helpers'

/** OBS opens the address without an account. */
async function openInObs(page: Page) {
  const address = await page.getByRole('textbox', { name: 'Adres alertów' }).inputValue()
  const obs = await (await page.context().browser()!.newContext()).newPage()
  const connected = obs.waitForResponse(response => response.url().endsWith('/events'))
  await obs.goto(address)
  await connected
  return obs
}

test('OBS shows a test alert and then a new follower', async ({ page, browser }) => {
  const username = await signUp(page, 'marta')
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  await page.getByRole('button', { name: 'Wyślij próbny alert: Nowy moderator' }).click()
  await expect(obs.getByText(`${username} dołącza do moderatorów`)).toBeVisible()
  await expect(page.frameLocator('iframe').getByText(username)).toBeVisible()

  const { page: viewer, username: follower } = await newUser(browser, 'widz')
  await open(viewer, `/channels/${username}`)
  await viewer.getByRole('main').getByRole('button', { name: 'Obserwuj' }).click()
  await expect(obs.getByText(`${follower} obserwuje kanał`)).toBeVisible({ timeout: 10_000 })
  await expect(obs.getByText(username, { exact: true })).toBeHidden()
})
