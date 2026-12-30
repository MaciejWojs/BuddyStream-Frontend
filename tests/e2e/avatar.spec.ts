import { expect, type Page, test } from '@playwright/test'

import { open, signUp } from './helpers'

async function choose(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Wgraj zdjęcie' }).click()
  await (await chooser).setFiles(file)
}

const pictureOf = (page: Page) => page.getByRole('main').locator('.avatar img').first()

/** The one that the browser has picked. A picture that cannot be loaded has no width. */
const fileOf = (page: Page) =>
  pictureOf(page).evaluate((image: HTMLImageElement) => image.naturalWidth && image.currentSrc)

test('everybody sees a new picture, and a file that is not one changes nothing', async ({ page, browser }) => {
  const username = await signUp(page, 'marta')
  await open(page, '/settings')
  await expect(pictureOf(page)).toBeHidden()

  const buffer = await page.screenshot({ clip: { x: 0, y: 0, width: 600, height: 600 } })
  await choose(page, { name: 'me.png', mimeType: 'image/png', buffer })
  // 6 rem, so neither the smallest file nor the largest one. The worker may need a while on a busy machine.
  await expect.poll(() => fileOf(page), { timeout: 15_000 }).toMatch(/-256\.webp$/)

  const address = await pictureOf(page).getAttribute('src')
  await choose(page, { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') })
  await expect(page.getByText('Nie udało się odczytać tego zdjęcia.')).toBeVisible()
  await expect(pictureOf(page)).toHaveAttribute('src', address!)

  const guest = await (await browser.newContext()).newPage()
  const channel = (await page.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  expect(channel).toContain(username)
  await open(guest, channel)
  await expect.poll(() => fileOf(guest)).toMatch(/-256\.webp$/)
  await expect(pictureOf(guest)).toHaveAttribute('src', address!)
})
