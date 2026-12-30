import { expect, type Page, test } from '@playwright/test'

import { open, signUp } from './helpers'

async function choose(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Wgraj zdjęcie' }).click()
  await (await chooser).setFiles(file)
}

const pictureOf = (page: Page) => page.getByRole('main').locator('.avatar img').first()

/** A picture that cannot be loaded has no width. */
const widthOf = (page: Page) => pictureOf(page).evaluate((image: HTMLImageElement) => image.naturalWidth)

test('everybody sees a new picture, and a file that is not one changes nothing', async ({ page, browser }) => {
  const username = await signUp(page, 'marta')
  await open(page, '/settings')
  await expect(pictureOf(page)).toBeHidden()

  const buffer = await page.screenshot({ clip: { x: 0, y: 0, width: 64, height: 64 } })
  await choose(page, { name: 'me.png', mimeType: 'image/png', buffer })
  await expect.poll(() => widthOf(page)).toBe(64)

  const address = await pictureOf(page).getAttribute('src')
  await choose(page, { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') })
  await expect(page.getByText('Nie udało się odczytać tego zdjęcia.')).toBeVisible()
  await expect(pictureOf(page)).toHaveAttribute('src', address!)

  const guest = await (await browser.newContext()).newPage()
  const channel = (await page.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  expect(channel).toContain(username)
  await open(guest, channel)
  await expect.poll(() => widthOf(guest)).toBe(64)
  await expect(pictureOf(guest)).toHaveAttribute('src', address!)
})
