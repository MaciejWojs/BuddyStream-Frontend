import { expect, test } from '@playwright/test'

import { changeUser, newUser, open, signUp } from './helpers'

test('follows a channel, and takes it back when the backend fails', async ({ page, browser }) => {
  const { username } = await newUser(browser, 'marta')
  await signUp(page, 'olek')
  await open(page, `/channels/${username}`)
  const button = page.getByRole('main').getByRole('button', { name: /^Obserwuj/ })
  const inSidebar = page.getByRole('navigation').getByText(username)

  await page.route('**/follow', route => route.fulfill({ status: 500 }))
  await button.click()
  await expect(page.getByRole('alert')).toContainText(`Nie udało się zaobserwować kanału ${username}.`)
  await expect(button).toHaveText('Obserwuj')
  await expect(inSidebar).toBeHidden()

  await page.unroute('**/follow')
  await button.click()
  await expect(button).toHaveText('Obserwujesz')
  await expect(inSidebar).toBeVisible()
  await page.reload()
  await expect(button).toHaveText('Obserwujesz')
})

test('a message stays for as long as it has the focus', async ({ page, browser }) => {
  const { username } = await newUser(browser, 'marta')
  await signUp(page, 'olek')
  await page.clock.install()
  await open(page, `/channels/${username}`)
  await page.route('**/follow', route => route.fulfill({ status: 500 }))
  await page.getByRole('main').getByRole('button', { name: 'Obserwuj' }).click()

  const close = page.getByRole('alert').getByRole('button', { name: 'Zamknij' })
  await close.focus()
  await page.clock.runFor(20_000)
  await expect(close).toBeFocused()

  await close.blur()
  await page.clock.runFor(6000)
  await expect(close).toBeHidden()
})

test('shows everybody their own list after another person has used the same tab', async ({ page, browser }) => {
  const [{ username: marta }, { username: other }] = [await newUser(browser, 'marta'), await newUser(browser, 'ola')]
  const viewer = await signUp(page, 'olek')
  await open(page, `/channels/${marta}`)
  await page.getByRole('main').getByRole('button', { name: 'Obserwuj' }).click()
  const inSidebar = page.getByRole('navigation').getByText(marta)
  await expect(inSidebar).toBeVisible()

  await changeUser(page, other)
  await expect(page.getByText('Nikogo jeszcze nie obserwujesz')).toBeVisible()
  await changeUser(page, viewer)
  await expect(inSidebar).toBeVisible()
})
