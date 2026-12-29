import { expect, test } from '@playwright/test'

import { open, signUp } from './helpers'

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

  await page.getByRole('link', { name: 'Otwórz stronę transmisji' }).click()
  await expect(page.getByRole('heading', { name: 'Transmisja zaraz się zacznie' })).toBeVisible()
})
