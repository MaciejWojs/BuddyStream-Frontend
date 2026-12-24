import { expect, test } from '@playwright/test'

import { newUser, open, signUp } from './helpers'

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
