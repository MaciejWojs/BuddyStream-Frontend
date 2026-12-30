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

const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')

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

test('the streamer changes what an alert says and turns it off', async ({ page, browser }) => {
  const username = await signUp(page, 'marta')
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  const panel = page.locator('section').filter({ hasText: 'Nowy obserwujący' })
  await panel.getByLabel('Treść').fill('Witaj, {nick}!')
  await panel.getByLabel('Pokazuj ten alert').uncheck()
  await panel.getByRole('button', { name: 'Zapisz' }).click()
  await expect(panel.getByRole('status')).toHaveText('Zapisano.')

  const { page: viewer } = await newUser(browser, 'widz')
  await open(viewer, `/channels/${username}`)
  await viewer.getByRole('main').getByRole('button', { name: 'Obserwuj' }).click()
  await expect(viewer.getByRole('main').getByRole('button', { name: 'Obserwujesz' })).toBeVisible()
  await panel.getByRole('button', { name: 'Wyślij próbny alert' }).click()
  // It would wait for the alert about the follower to end.
  await expect(obs.getByText(`Witaj, ${username}!`)).toBeVisible({ timeout: 3000 })

  await open(page, '/studio/alerts')
  await expect(panel.getByLabel('Treść')).toHaveValue('Witaj, {nick}!')
  await expect(panel.getByLabel('Pokazuj ten alert')).not.toBeChecked()
  await expect(page.locator('section').filter({ hasText: 'Blokada na czacie' }).getByRole('checkbox')).not.toBeChecked()
})

test('an alert has a GIF until the streamer removes it', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  const panel = page.locator('section').filter({ hasText: 'Nowy obserwujący' })
  const choose = async (buffer: Buffer) => {
    const chooser = page.waitForEvent('filechooser')
    await panel.getByRole('button', { name: /obraz lub GIF|Zmień obraz/ }).click()
    await (await chooser).setFiles({ name: 'alert.gif', mimeType: 'image/gif', buffer })
  }
  await choose(Buffer.concat([gif, Buffer.alloc(2 * 1024 * 1024)]))
  await expect(panel.getByText('Ten plik jest za duży.')).toBeVisible()
  await choose(gif)
  await expect(panel.getByRole('img', { name: 'Obraz w alercie' })).toBeVisible()

  await panel.getByRole('button', { name: 'Wyślij próbny alert' }).click()
  const picture = obs.locator('.alert img')
  await expect(picture).toHaveAttribute('src', /\.gif$/)
  // A picture that cannot be loaded has no width.
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1)

  await panel.getByRole('button', { name: 'Usuń obraz' }).click()
  await expect(panel.getByRole('img', { name: 'Obraz w alercie' })).toBeHidden()
  await panel.getByRole('button', { name: 'Wyślij próbny alert' }).click()
  await expect(picture).toBeHidden({ timeout: 10_000 })
  await expect(obs.locator('.alert')).toBeVisible()
})
