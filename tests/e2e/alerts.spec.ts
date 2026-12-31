import { expect, type Page, test } from '@playwright/test'

import { newUser, open, signUp } from './helpers'

/** OBS opens the address without an account. */
async function openInObs(page: Page) {
  const address = await page.getByRole('textbox', { name: 'Adres alertów' }).inputValue()
  const obs = await (await page.context().browser()!.newContext()).newPage()
  const connected = obs.waitForResponse(response => response.url().includes('/events?lang=pl'))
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
  await panel.getByRole('slider', { name: 'Głośność dźwięku' }).fill('110')
  await expect(panel.getByRole('status')).toBeEmpty()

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

test('the longest alert fits in a small source in OBS', async ({ page }) => {
  const username = await signUp(page, 'a'.repeat(21))
  expect(username).toHaveLength(30)
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  await obs.setViewportSize({ width: 400, height: 300 })
  const panel = page.locator('section').filter({ hasText: 'Nowy obserwujący' })
  await panel.getByLabel('Treść').fill('{nick}'.padEnd(100, ' szeroka'))
  await panel.getByRole('button', { name: 'Zapisz' }).click()
  await expect(panel.getByRole('status')).toHaveText('Zapisano.')

  await panel.getByRole('button', { name: 'Wyślij próbny alert' }).click()
  await expect(obs.getByText(username)).toBeVisible()
  await expect(obs.locator('.alert')).toBeInViewport({ ratio: 1 })
  expect(await obs.evaluate(() => document.documentElement.scrollHeight)).toBe(300)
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

/** 8 kHz, mono, 8 bits. */
function silentWav(seconds: number) {
  const size = seconds * 8000
  const header = Buffer.from('524946460000000057415645666d74201000000001000100401f0000401f00000100080064617461', 'hex')
  const wav = Buffer.concat([header, Buffer.alloc(4), Buffer.alloc(size, 128)])
  wav.writeUInt32LE(36 + size, 4)
  wav.writeUInt32LE(size, 40)
  return wav
}

test('an alert stays in OBS until its sound ends', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  // OBS plays sounds without a click, an ordinary browser does not.
  await obs.locator('body').click()
  const panel = page.locator('section').filter({ hasText: 'Nowy obserwujący' })
  const choose = async (seconds: number) => {
    const chooser = page.waitForEvent('filechooser')
    await panel.getByRole('button', { name: /Dodaj dźwięk|Zmień dźwięk/ }).click()
    await (await chooser).setFiles({ name: 'alert.wav', mimeType: 'audio/wav', buffer: silentWav(seconds) })
  }
  await choose(31)
  await expect(panel.getByText('Ten dźwięk jest za długi.')).toBeVisible()
  await choose(9)
  await expect(panel.getByLabel('Dźwięk alertu')).toBeVisible()
  await panel.getByRole('slider', { name: 'Głośność dźwięku' }).fill('250')
  await panel.getByRole('button', { name: 'Zapisz' }).click()
  await expect(panel.getByRole('status')).toHaveText('Zapisano.')

  await panel.getByRole('button', { name: 'Wyślij próbny alert' }).click()
  const sound = obs.locator('audio')
  await expect(sound).toHaveJSProperty('muted', false)
  await expect(sound).toHaveAttribute('data-volume', '250')
  await expect(page.frameLocator('iframe').locator('audio')).toHaveJSProperty('muted', true)
  // Without a sound it would disappear after 6 seconds.
  await expect
    .poll(() => sound.evaluate((audio: HTMLAudioElement) => audio.currentTime), { timeout: 9000 })
    .toBeGreaterThan(7)
  await expect(obs.locator('.alert')).toBeHidden({ timeout: 5000 })

  await panel.getByRole('button', { name: 'Usuń dźwięk' }).click()
  await expect(panel.getByLabel('Dźwięk alertu')).toBeHidden()
})

test('the streamer skips an alert and clears those that wait', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio/alerts')
  const obs = await openInObs(page)
  for (const title of ['Nowy obserwujący', 'Nowy moderator', 'Blokada na czacie', 'Nowy obserwujący']) {
    await page.getByRole('button', { name: `Wyślij próbny alert: ${title}` }).click()
  }
  const queue = page.getByRole('list', { name: 'Alerty w kolejce' }).getByRole('listitem')
  await expect(queue).toHaveText([/Teraz.*obserwujący/, /Czeka.*moderator/, /Czeka.*Blokada/, /Czeka.*obserwujący/])
  await expect(obs.getByText('obserwuje kanał')).toBeVisible()

  await page.getByRole('button', { name: 'Pomiń' }).click()
  await expect(obs.getByText('dołącza do moderatorów')).toBeVisible({ timeout: 3000 })
  await page.getByRole('button', { name: 'Wyczyść kolejkę' }).click()
  await expect(queue).toHaveText([/Teraz.*moderator/])
  await expect(page.getByText('Żaden alert nie czeka na pokazanie.')).toBeVisible({ timeout: 10_000 })
  await expect(obs.locator('.alert')).toBeHidden()
})
