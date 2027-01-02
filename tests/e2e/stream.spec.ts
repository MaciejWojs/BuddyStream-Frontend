import { expect, test } from '@playwright/test'

import { admin as adminEmail, newUser, open, owner as ownerEmail, signIn } from './helpers'

let path: string
test.beforeEach(async ({ page }) => {
  await signIn(page, ownerEmail)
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

test('the chat works in a window of its own', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  await Promise.all([open(owner, path), open(viewer, path)])
  const opened = viewer.waitForEvent('popup')
  await viewer.getByRole('link', { name: 'Otwórz czat w osobnym oknie' }).click()
  const popup = await opened
  await expect(popup).toHaveURL(new RegExp(`${path}/chat$`))
  await expect(popup.getByRole('banner')).toHaveCount(0)

  const text = `Z okna ${username}`
  const field = popup.getByRole('textbox', { name: 'Wiadomość' })
  await field.fill(text)
  await field.press('Enter')
  await expect(owner.getByText(text)).toBeVisible()
  await expect(viewer.getByText(text)).toBeVisible()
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

test('a guest finds the stream and watches it', async ({ page: owner, browser }) => {
  await open(owner, path)
  const title = await owner.getByRole('heading', { level: 1 }).innerText()
  const channel = (await owner.getByRole('link', { name: 'Twój kanał' }).getAttribute('href'))!
  const username = channel.split('/').at(-1)!
  const guest = await (await browser.newContext()).newPage()

  for (const address of ['/', channel, `/search?q=${username}`]) {
    await open(guest, address)
    await expect(guest.getByRole('main').getByText(title)).toBeVisible()
  }
  await open(guest, path)
  await expect(guest).toHaveURL(new RegExp(`${path}$`))
  await expect(guest.getByRole('heading', { name: title })).toBeVisible()
  await expect(guest.getByText('Czat widzą tylko zalogowani.')).toBeVisible()
  await expect(guest.getByRole('textbox', { name: 'Wiadomość' })).toBeHidden()
  // Only Amazon IVS makes recordings. After a failure the text is different.
  await open(guest, '/recordings')
  await expect(guest.getByText('Nie ma jeszcze nagrań')).toBeVisible()
})

test('the owner chooses a moderator and dismisses them', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  await open(viewer, path)
  await expect(viewer.getByRole('textbox', { name: 'Wiadomość' })).toBeEnabled()

  await open(owner, '/settings')
  await owner.getByRole('button', { name: 'Dodaj moderatora' }).click()
  await owner.locator('#moderators').getByLabel('Nazwa użytkownika').fill(username)
  await owner.getByRole('button', { name: 'Dodaj', exact: true }).click()
  await expect(viewer.getByText('Jesteś teraz moderatorem tego czatu.')).toBeVisible()

  await owner.getByRole('button', { name: `Usuń moderatora: ${username}` }).click()
  await expect(viewer.getByText('Nie jesteś już moderatorem tego czatu.')).toBeVisible()
})

test('a message has rules, and somebody who comes later can read it', async ({ page: owner, browser }) => {
  const { page: writer, username } = await newUser(browser, 'olek')
  await open(writer, path)
  const field = writer.getByRole('textbox', { name: 'Wiadomość' })
  await field.fill('   ')
  await field.press('Enter')
  await expect(writer.getByText('Wpisz wiadomość.')).toBeVisible()
  await field.fill('a'.repeat(501))
  await field.press('Enter')
  await expect(writer.getByText('Wiadomość może mieć najwyżej 500 znaków.')).toBeVisible()

  const text = `Kto pierwszy? ${username}`
  await field.fill(text)
  await field.press('Enter')
  await expect(field).toHaveValue('')
  await expect(writer.locator('.message', { hasText: text })).toHaveCount(1)

  await open(owner, path)
  await expect(owner.locator('.message', { hasText: text })).toHaveCount(1)
})

test('viewers remove only their own messages', async ({ browser }) => {
  const { page: olek, username } = await newUser(browser, 'olek')
  const { page: marta } = await newUser(browser, 'marta')
  await Promise.all([open(olek, path), open(marta, path)])
  const text = `Do usunięcia ${username}`
  const field = olek.getByRole('textbox', { name: 'Wiadomość' })
  await field.fill(text)
  await field.press('Enter')

  const seen = marta.locator('.message', { hasText: text })
  await seen.hover()
  await expect(seen.getByRole('button')).toHaveCount(0)
  const own = olek.locator('.message', { hasText: text })
  await own.hover()
  await own.getByRole('button', { name: 'Usuń wiadomość' }).click()
  await expect(seen).toBeHidden()
})

test('a blocked viewer still reads, also after coming back', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  await Promise.all([open(owner, path), open(viewer, path)])
  const field = viewer.getByRole('textbox', { name: 'Wiadomość' })
  const greeting = `Hej ${username}`
  await field.fill(greeting)
  await field.press('Enter')
  const message = owner.locator('.message', { hasText: greeting })
  await message.hover()
  await message.getByRole('button', { name: `Zablokuj: ${username}` }).click()
  await owner.getByRole('button', { name: 'Zablokuj', exact: true }).click()

  const notice = viewer.getByText('Moderator zablokował ci pisanie')
  await expect(notice).toBeVisible()
  await viewer.reload()
  await expect(notice).toBeVisible()
  await expect(field).toBeHidden()

  const answer = `Czytasz dalej, ${username}`
  await owner.getByRole('textbox', { name: 'Wiadomość' }).fill(answer)
  await owner.getByRole('button', { name: 'Wyślij' }).click()
  await expect(viewer.getByText(answer)).toBeVisible()
})

test('a message sent again after a lost answer appears once', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  // Socket.IO sends `42<id>["chat:send",…]` and answers with `43<id>[…]`.
  let lost: string | undefined
  await viewer.routeWebSocket(/socket\.io/, socket => {
    const server = socket.connectToServer()
    socket.onMessage(message => {
      if (!lost && String(message).includes('"chat:send"')) lost = `43${/^42(\d+)/.exec(String(message))![1]}[`
      server.send(message)
    })
    server.onMessage(message => {
      if (!lost || !String(message).startsWith(lost)) socket.send(message)
    })
  })
  await Promise.all([open(owner, path), open(viewer, path)])

  const text = `Czy to doszło? ${username}`
  const field = viewer.getByRole('textbox', { name: 'Wiadomość' })
  await field.fill(text)
  await field.press('Enter')
  await expect(viewer.getByText('Nie udało się. Spróbuj ponownie.')).toBeVisible({ timeout: 10_000 })
  await field.press('Enter')
  await expect(field).toHaveValue('')
  await expect(viewer.locator('.message', { hasText: text })).toHaveCount(1)
  await expect(owner.locator('.message', { hasText: text })).toHaveCount(1)
})

test('the owner sees the statistics of the live stream', async ({ page: owner, browser }) => {
  const { page: viewer } = await newUser(browser, 'olek')
  await open(viewer, path)
  await viewer.getByRole('textbox', { name: 'Wiadomość' }).fill('Dobre statystyki?')
  await viewer.getByRole('button', { name: 'Wyślij' }).click()
  await expect(viewer.getByRole('textbox', { name: 'Wiadomość' })).toHaveValue('')

  await open(owner, '/studio/statistics')
  const value = (name: string) => owner.locator('dl > div', { hasText: name }).getByRole('definition')
  await expect(value('widzów teraz')).toHaveText(/^[1-9]/, { timeout: 15_000 })
  await expect(value('osób pisało na czacie')).toHaveText(/^[1-9]/)
  await expect(owner.getByRole('heading', { name: 'Średnia długość transmisji' })).toBeVisible()
  await expect(owner.getByRole('main').getByRole('alert')).toHaveCount(0)
})

test('OBS shows the chat of a live stream', async ({ page: owner, browser }) => {
  const { page: viewer, username } = await newUser(browser, 'olek')
  await open(viewer, path)
  const write = async (text: string) => {
    await viewer.getByRole('textbox', { name: 'Wiadomość' }).fill(text)
    await viewer.getByRole('button', { name: 'Wyślij' }).click()
  }
  await write(`Przed OBS ${username}`)
  await expect(viewer.locator('.message', { hasText: 'Przed OBS' })).toBeVisible()

  // OBS opens the address without an account.
  await owner.getByRole('link', { name: 'Czat w OBS' }).click()
  const address = await owner.getByRole('textbox', { name: 'Adres czatu' }).inputValue()
  const obs = await (await browser.newContext()).newPage()
  await obs.goto(address)
  await expect(obs.getByText(`Przed OBS ${username}`)).toBeVisible()
  await write(`<b>Teraz</b> ${username}`)
  const message = obs.getByRole('listitem').filter({ hasText: `<b>Teraz</b> ${username}` })
  await expect(message).toContainText(username)

  const seen = viewer.locator('.message', { hasText: 'Teraz' })
  await seen.hover()
  await seen.getByRole('button', { name: 'Usuń wiadomość' }).click()
  await expect(message).toBeHidden()
  await expect(obs.getByText(`Przed OBS ${username}`)).toBeVisible()
})

test('the owner gets to the overlays while live', async ({ page: owner }) => {
  for (const [name, path] of [
    ['Alerty', '/studio/alerts'],
    ['Czat w OBS', '/studio/chat']
  ] as const) {
    await open(owner, '/')
    await owner.getByRole('link', { name: 'Jesteś na antenie' }).click()
    await owner.getByRole('main').getByRole('link', { name }).click()
    await expect(owner).toHaveURL(path)
  }
})

// The last one, because afterwards the owner is not live.
test('an administrator interrupts the stream', async ({ page: owner, browser }) => {
  const { page: viewer } = await newUser(browser, 'olek')
  await open(viewer, path)
  await expect(viewer.getByRole('button', { name: 'Przerwij transmisję' })).toBeHidden()
  await open(owner, '/studio')
  await expect(owner.getByText('zatrzymaj nadawanie w programie')).toBeVisible()
  const otherTab = await owner.context().newPage()
  await open(otherTab, '/recordings')
  await expect(otherTab.getByRole('link', { name: 'Jesteś na antenie' })).toBeVisible()
  const admin = await (await browser.newContext()).newPage()
  await signIn(admin, adminEmail)
  await open(admin, path)

  await admin.getByRole('button', { name: 'Przerwij transmisję' }).click()
  await admin.getByRole('dialog').getByRole('button', { name: 'Przerwij transmisję' }).click({ delay: 2500 })

  await expect(viewer.getByRole('heading', { name: 'Transmisja się skończyła' })).toBeVisible()
  // Sooner than they would ask by themselves.
  await expect(owner.getByRole('heading', { name: 'Przygotuj transmisję' })).toBeVisible({ timeout: 3000 })
  await expect(otherTab.getByRole('link', { name: 'Nadawaj' })).toBeVisible({ timeout: 3000 })
})
