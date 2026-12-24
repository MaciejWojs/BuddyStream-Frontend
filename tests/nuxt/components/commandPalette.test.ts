import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CommandPalette } from '#components'

import { createUser } from '../createUser'

const { navigateTo } = vi.hoisted(() => ({ navigateTo: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)

enableAutoUnmount(afterEach)

beforeEach(() => {
  navigateTo.mockClear()
  useUserStore().user = createUser()
})

async function search(text: string) {
  const wrapper = await mountSuspended(CommandPalette, { attachTo: document.body })
  await wrapper.get('input').setValue(text)
  return {
    wrapper,
    labels: () => wrapper.findAll('[role=option]').map(option => option.text()),
    submit: () => wrapper.get('form').trigger('submit')
  }
}

describe('CommandPalette', () => {
  it('opens and closes with the shortcut', async () => {
    const { wrapper } = await search('')
    const dialog = wrapper.get('dialog').element as HTMLDialogElement
    const press = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true }))
    press()
    expect(dialog.open).toBe(true)
    press()
    expect(dialog.open).toBe(false)
  })

  it('finds a function without Polish letters and by another word', async () => {
    const { labels, wrapper } = await search('zmien nazwe')
    expect(labels()[0]).toBe('Zmień nazwę użytkownika')
    await wrapper.get('input').setValue('OBS serwer')
    expect(labels()[0]).toBe('Pokaż klucz transmisji')
  })

  it('opens the chosen page', async () => {
    const { submit } = await search('statystyki')
    await submit()
    expect(navigateTo).toHaveBeenCalledWith('/studio/statistics')
  })

  it('passes other words to the search', async () => {
    const { labels, submit } = await search('gra & muzyka')
    expect(labels()).toEqual(['Szukaj „gra & muzyka” wśród kanałów i transmisji'])
    await submit()
    expect(navigateTo).toHaveBeenCalledWith('/search?q=gra%20%26%20muzyka')
  })

  it('offers a guest only what works without an account', async () => {
    useUserStore().user = null
    const { labels } = await search('')
    expect(labels()).toEqual(['Główna', 'Na żywo teraz', 'Nagrania', 'Zaloguj się', 'Załóż konto'])
  })
})
