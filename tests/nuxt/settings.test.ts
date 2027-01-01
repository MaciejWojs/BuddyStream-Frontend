import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { LanguageSelect, PreferencesPanel } from '#components'

import { createUser } from './createUser'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

beforeEach(() => {
  api.mockReset().mockResolvedValue(undefined)
  useUserStore().user = createUser()
})
afterEach(() => useNuxtApp().$i18n.setLocale('pl'))

it('shows a change at once, and takes back only the one that failed', async () => {
  const store = useSettingsStore()
  const { promise, reject } = Promise.withResolvers<void>()
  api.mockReturnValueOnce(promise)
  const failing = store.change('chatLarge', true)
  expect(store.settings.chatLarge).toBe(true)
  await store.change('chatTimes', false)
  expect(api).toHaveBeenLastCalledWith('/users/me/settings', { method: 'PATCH', body: { chatTimes: false } })

  reject(new Error('unavailable'))
  await expect(failing).rejects.toThrow('unavailable')
  expect(store.settings).toMatchObject({ chatLarge: false, chatTimes: false })
})

it('leaves the settings of the next user alone', async () => {
  const store = useSettingsStore()
  const { promise, reject } = Promise.withResolvers<void>()
  api.mockReturnValueOnce(promise)
  const failing = store.change('chatTimes', false)
  useUserStore().user = null
  expect(store.settings.chatTimes).toBe(true)

  useUserStore().user = createUser({ id: 'next', settings: { ...createUser().settings, chatTimes: false } })
  reject(new Error('unavailable'))
  await expect(failing).rejects.toThrow()
  expect(store.settings.chatTimes).toBe(false)
})

it('keeps the settings of a guest without the account', async () => {
  const store = useSettingsStore()
  useUserStore().user = null
  await store.change('chatLarge', true)
  expect(store.settings.chatLarge).toBe(true)
  expect(api).not.toHaveBeenCalled()

  useUserStore().user = createUser()
  expect(store.settings.chatLarge).toBe(false)
  useUserStore().user = null
  await store.change('chatLarge', false)
})

it('says in the panel whether a setting is saved', async () => {
  const panel = await mountSuspended(PreferencesPanel)
  const input = panel.get<HTMLInputElement>('#notifiesStreams')
  expect(input.element.checked).toBe(true)
  await input.setValue(false)
  await vi.waitFor(() => expect(panel.get('[role=status]').text()).toBe('Zapisano.'))

  api.mockRejectedValueOnce(new Error('unavailable'))
  await input.setValue(true)
  await vi.waitFor(() => expect(panel.get('[role=status]').text()).toContain('Nie udało się zapisać'))
  expect(input.element.checked).toBe(false)
})

it('shows the settings of the next user, and the defaults when nobody is signed in', async () => {
  const { settings } = createUser()
  useUserStore().user = createUser({ settings: { ...settings, chatLarge: true, notifiesStreams: false } })
  const panel = await mountSuspended(PreferencesPanel)
  const checked = () => panel.findAll<HTMLInputElement>('input').map(({ element }) => [element.id, element.checked])
  expect(checked()).toEqual([
    ['notifiesStreams', false],
    ['chatTimes', true],
    ['chatLarge', true]
  ])

  useUserStore().user = createUser({ id: 'next', settings: { ...settings, chatTimes: false } })
  await nextTick()
  expect(checked()).toEqual([
    ['notifiesStreams', true],
    ['chatTimes', false],
    ['chatLarge', false]
  ])

  useUserStore().user = null
  expect(useSettingsStore().settings).toEqual(settings)
})

it('takes the language from the account', async () => {
  const { $i18n } = useNuxtApp()
  api.mockResolvedValueOnce(createUser({ settings: { ...createUser().settings, language: 'en' } }))
  await useUserStore().load()
  expect($i18n.locale.value).toBe('en')

  api.mockResolvedValueOnce(createUser())
  await useUserStore().load()
  expect($i18n.locale.value).toBe('en')
})

it('saves the language only for a signed-in user', async () => {
  const select = (await mountSuspended(LanguageSelect)).get('select')
  await select.setValue('en')
  await vi.waitFor(() =>
    expect(api).toHaveBeenCalledWith('/users/me/settings', { method: 'PATCH', body: { language: 'en' } })
  )

  api.mockClear()
  useUserStore().user = null
  await select.setValue('pl')
  await vi.waitFor(() => expect(useNuxtApp().$i18n.locale.value).toBe('pl'))
  await flushPromises()
  expect(api).not.toHaveBeenCalled()
})
