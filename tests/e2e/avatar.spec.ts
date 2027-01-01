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
  await page.getByRole('dialog').getByRole('button', { name: 'Zapisz' }).click()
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

test('a dropped picture can be moved, rotated and given up', async ({ page }) => {
  await signUp(page, 'iga')
  await open(page, '/settings')
  // Red on the left, blue on the right.
  const dataTransfer = await page.evaluateHandle(async () => {
    const canvas = new OffscreenCanvas(800, 400)
    const context = canvas.getContext('2d')!
    context.fillStyle = 'red'
    context.fillRect(0, 0, 400, 400)
    context.fillStyle = 'blue'
    context.fillRect(400, 0, 400, 400)
    const transfer = new DataTransfer()
    transfer.items.add(new File([await canvas.convertToBlob()], 'me.png', { type: 'image/png' }))
    return transfer
  })
  const drop = () => page.getByRole('main').locator('.avatar').first().dispatchEvent('drop', { dataTransfer })
  const dialog = page.getByRole('dialog', { name: 'Dopasuj zdjęcie' })
  const picture = dialog.getByRole('img', { name: 'Zdjęcie profilowe' })
  /** The color in the middle of the top, right, bottom and left edge. */
  const edges = () =>
    picture.evaluate((canvas: HTMLCanvasElement) => {
      const at = (x: number, y: number) => canvas.getContext('2d')!.getImageData(x * 511, y * 511, 1, 1).data
      const points = [at(0.45, 0), at(1, 0.45), at(0.45, 1), at(0, 0.45)]
      return points.map(([red, , blue]) => (red! > 200 ? 'red' : blue! > 200 ? 'blue' : 'none')).join(' ')
    })

  await drop()
  await expect.poll(edges).toBe('red blue red red')
  await dialog.getByRole('button', { name: 'Obróć' }).click()
  await expect.poll(edges).toBe('red red blue red')
  await dialog.getByRole('button', { name: 'Anuluj' }).click()
  await expect(dialog).toBeHidden()
  await expect(pictureOf(page)).toBeHidden()

  await drop()
  await expect.poll(edges).toBe('red blue red red')
  const { x, y, width } = (await picture.boundingBox())!
  await page.mouse.move(x + width / 2, y + width / 2)
  await page.mouse.down()
  // Further than the picture goes, so that it stops at its edge.
  await page.mouse.move(x + width * 2, y + width / 2, { steps: 5 })
  await page.mouse.up()
  await expect.poll(edges).toBe('red red red red')
  await dialog.getByRole('button', { name: 'Zapisz' }).click()
  await expect.poll(() => fileOf(page), { timeout: 15_000 }).toMatch(/-256\.webp$/)
})
