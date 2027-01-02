import { expect, test } from '@playwright/test'

import { newUser, open, owner, publisher, signIn, signUp } from './helpers'

test('prepares the first stream and changes it', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio')
  await page.getByLabel('Tytuł').fill('Noc w lesie')
  await page.getByLabel('Opis').fill('Gramy do rana')
  await page.getByRole('button', { name: 'Utwórz transmisję' }).click()
  await expect(page.getByRole('heading', { name: 'Twoja transmisja' })).toBeVisible()
  await expect(page.getByText('Czeka na sygnał')).toBeVisible()

  await page.getByLabel('Tytuł').fill('Noc w górach')
  await page.getByRole('button', { name: 'Zapisz' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Zapisano' })).toBeVisible()
  await open(page, '/studio')
  await expect(page.getByLabel('Tytuł')).toHaveValue('Noc w górach')
  await expect(page.getByRole('link', { name: 'Otwórz stronę transmisji' })).toBeHidden()
})

test('takes the thumbnail before the stream is there', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Wgraj miniaturę' }).click()
  const buffer = await page.screenshot()
  await (await chooser).setFiles({ name: 'forest.png', mimeType: 'image/png', buffer })
  await expect(page.locator('img.chosen')).toBeVisible()

  await page.getByLabel('Tytuł').fill('Noc w lesie')
  await page.getByLabel('Opis').fill('Gramy do rana')
  await page.getByRole('button', { name: 'Utwórz transmisję' }).click()
  await expect(page.locator('main .thumbnail img')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('img.chosen')).toBeHidden()
})

test('takes a thumbnail dropped anywhere on the page', async ({ page }) => {
  await signIn(page, owner)
  await open(page, '/studio')
  const drag = (name: string, type: string) =>
    page.evaluateHandle(
      async ([name, type]) => {
        const transfer = new DataTransfer()
        const canvas = new OffscreenCanvas(640, 360)
        canvas.getContext('2d')!.fillRect(0, 0, 640, 360)
        const picture = await canvas.convertToBlob()
        transfer.items.add(new File([picture], name!, { type }))
        return transfer
      },
      [name, type]
    )
  const body = page.locator('body')

  const notes = { dataTransfer: await drag('notes.txt', 'text/plain') }
  await body.dispatchEvent('dragenter', notes)
  await expect(page.getByText('Upuść, żeby ustawić miniaturę')).toBeVisible()
  await body.dispatchEvent('drop', notes)
  await expect(page.getByText('Upuść, żeby ustawić miniaturę')).toBeHidden()
  await expect(page.getByText('Nie udało się odczytać tego zdjęcia.')).toBeVisible()

  const thumbnail = page.locator('.picture .thumbnail img')
  const before = (await thumbnail.count()) ? await thumbnail.getAttribute('src') : ''
  await body.dispatchEvent('drop', { dataTransfer: await drag('forest.png', 'image/png') })
  await expect(thumbnail).not.toHaveAttribute('src', before!, { timeout: 15_000 })
})

test('chooses what is public at once, also before the first stream', async ({ page }) => {
  await signUp(page, 'marta')
  await open(page, '/studio')
  await expect(page.getByRole('heading', { name: 'Na początku transmisję widzisz tylko ty' })).toBeVisible()
  await page.getByRole('link', { name: 'Zmień w ustawieniach' }).click()
  await page.getByLabel('Transmisje').check()
  await expect(page.getByRole('status').filter({ hasText: 'Zapisano' })).toBeVisible()

  await open(page, '/studio')
  await expect(page.getByRole('heading', { name: 'Widzowie zobaczą cię od pierwszej sekundy' })).toBeVisible()
})

test('shows a live stream to others only after its owner publishes it', async ({ page: streamer, browser }) => {
  await signIn(streamer, publisher)
  await open(streamer, '/studio')
  const channel = (await streamer.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  const { page: viewer, username } = await newUser(browser, 'olek')
  await open(viewer, channel)
  await expect(viewer.getByText('Teraz poza anteną')).toBeVisible()
  await viewer.getByRole('button', { name: 'Obserwuj' }).click()
  await expect(viewer.getByRole('button', { name: 'Obserwujesz' })).toBeVisible()

  const { page: quiet } = await newUser(browser, 'ola')
  await open(quiet, channel)
  await quiet.getByRole('button', { name: 'Obserwuj' }).click()
  await open(quiet, '/settings')
  await quiet.getByLabel('Powiadomienia o transmisjach').uncheck()
  await expect(quiet.getByText('Zapisano.')).toBeVisible()

  await open(streamer, '/recordings')
  await streamer.getByRole('link', { name: 'Nadajesz niepublicznie' }).click()
  await expect(streamer.getByRole('heading', { name: 'Tylko ty widzisz tę transmisję' })).toBeVisible()
  await expect(streamer.getByText('Potem ją przerwiemy i zmienimy klucz')).toBeVisible()
  await expect(streamer.getByText('Czat otworzy się, gdy transmisja będzie publiczna.')).toBeVisible()
  const otherTab = await streamer.context().newPage()
  await open(otherTab, '/')
  await expect(otherTab.getByRole('link', { name: 'Nadajesz niepublicznie' })).toBeVisible()
  await streamer.getByRole('button', { name: 'Udostępnij publicznie' }).click()
  // Sooner than it would ask by itself.
  await expect(otherTab.getByRole('link', { name: 'Jesteś na antenie' })).toBeVisible({ timeout: 3000 })

  await expect(streamer.getByRole('heading', { name: 'Na antenie' })).toBeVisible()
  await expect(streamer.getByRole('link', { name: 'Jesteś na antenie' })).toBeVisible()
  await expect(streamer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()
  await expect(viewer.getByRole('button', { name: 'Powiadomienia, nowe: 1' })).toBeVisible()
  await expect(viewer.getByRole('link', { name: 'Dołącz do transmisji' })).toBeVisible({ timeout: 3000 })
  await quiet.reload()
  await quiet.getByRole('button', { name: 'Powiadomienia', exact: true }).click()
  await expect(quiet.getByText('Damy znać, gdy ktoś, kogo obserwujesz, zacznie nadawać.').last()).toBeVisible()
  await expect(quiet.getByRole('link', { name: /^Nowa transmisja/ })).toBeHidden()

  // The same person on another device, which was not there when the stream started.
  const elsewhere = await (await browser.newContext()).newPage()
  await signIn(elsewhere, `${username}@example.com`)
  await elsewhere.getByRole('button', { name: 'Powiadomienia, nowe: 1' }).click()
  await expect(elsewhere.getByRole('link', { name: /^Nowa transmisja/ })).toBeVisible()
  await elsewhere.keyboard.press('Escape')
  await expect(elsewhere.getByRole('button', { name: 'Powiadomienia', exact: true })).toBeVisible()
  await open(viewer, channel)
  await expect(viewer.getByRole('button', { name: 'Powiadomienia', exact: true })).toBeVisible()
})
