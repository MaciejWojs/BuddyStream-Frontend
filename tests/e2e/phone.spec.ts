import { devices, expect, type Page, test } from '@playwright/test'

import { newUser, open, owner, signIn } from './helpers'

const phones = {
  'the smallest phone': { width: 320, height: 568 },
  'a phone': { width: 393, height: 852 },
  'a phone on its side': { width: 844, height: 390 }
}
test.use({ isMobile: true, hasTouch: true, userAgent: devices['Pixel 7'].userAgent })

const expectToFit = (page: Page) =>
  expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

for (const [name, viewport] of Object.entries(phones)) {
  test.describe(name, () => {
    test.use({ viewport })

    test('no page scrolls sideways', async ({ page }) => {
      for (const path of ['/login', '/register']) {
        await open(page, path)
        await expectToFit(page)
      }
      await signIn(page, owner)
      const paths = ['/', '/streams', '/following', '/recordings', '/search?q=o', '/settings', '/channels/owner']
      const studio = ['', '/live', '/alerts', '/chat', '/recordings', '/statistics'].map(path => `/studio${path}`)
      for (const path of [...paths, ...studio]) {
        await open(page, path)
        await expect(page.getByRole('main')).toBeVisible()
        await expectToFit(page)
      }
    })

    test('the video and the form of the chat are both in view', async ({ page, browser }) => {
      await signIn(page, owner)
      await open(page, '/studio')
      const path = (await page.getByRole('link', { name: 'Otwórz stronę transmisji' }).getAttribute('href'))!
      const { page: viewer } = await newUser(browser, 'ola')
      await viewer.setViewportSize(viewport)
      await open(viewer, path)
      const field = viewer.getByRole('textbox', { name: 'Wiadomość' })
      await expect(field).toBeEnabled()
      await expect(field).toBeInViewport({ ratio: 1 })
      await expect(viewer.locator('.player')).toBeInViewport({ ratio: 0.9 })
      await expectToFit(viewer)
    })
  })
}

test('the bar at the bottom leads to the pages', async ({ page }) => {
  await page.setViewportSize(phones['a phone'])
  await signIn(page, owner)
  const navigation = page.getByRole('navigation')
  for (const [name, path] of [
    // The owner is live.
    ['Na żywo', '/studio/live'],
    ['Nagrania', '/recordings'],
    ['Główna', '/']
  ] as const) {
    await navigation.getByRole('link', { name, exact: true }).tap()
    await expect(page).toHaveURL(path)
  }
})
