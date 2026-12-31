import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import Recordings from '~/pages/studio/recordings.vue'

import { AppSnackbar } from '#components'

import { confirm } from '../confirm'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const recording: OwnRecording = {
  id: 'rec',
  title: 'Noc w lesie',
  startedAt: '2026-12-24T11:12:49.000Z',
  status: 'ready',
  durationMs: 245_986,
  publishedAt: null,
  thumbnail_key: null,
  thumbnail_placeholder: null
}
let recordings: OwnRecording[]

beforeEach(() => {
  recordings = [recording]
  clearNuxtData('own-recordings')
  api
    .mockReset()
    .mockImplementation(async (_path: string, { method = 'GET', body = {} as { public?: boolean } } = {}) => {
      if (method === 'PATCH') recordings = [{ ...recording, publishedAt: body.public ? recording.startedAt : null }]
      if (method === 'DELETE') recordings = []
      return recordings
    })
})

describe('own recordings', () => {
  it('publishes a private recording and hides it again', async () => {
    const wrapper = await mountSuspended(Recordings)
    expect(wrapper.get('article').text()).toContain('Niepubliczne')

    await wrapper.get('article > .actions > button').trigger('click')
    await vi.waitFor(() => expect(wrapper.get('article').text()).toContain('Publiczne'))
    expect(api).toHaveBeenCalledWith('/streams/rec/recording', { method: 'PATCH', body: { public: true } })

    await wrapper.get('article > .actions > button').trigger('click')
    await vi.waitFor(() => expect(wrapper.get('article').text()).toContain('Niepubliczne'))
    expect(api).toHaveBeenCalledWith('/streams/rec/recording', { method: 'PATCH', body: { public: false } })
  })

  it('asks before it deletes a recording', async () => {
    const wrapper = await mountSuspended(Recordings)
    await wrapper.findAll('article > .actions > button').at(-1)!.trigger('click')
    expect(wrapper.get('dialog h2').text()).toBe('Usunąć nagranie „Noc w lesie”?')
    expect(recordings).toHaveLength(1)

    await confirm(wrapper)
    await vi.waitFor(() => expect(wrapper.text()).toContain('Nie ma jeszcze nagrań'))
    expect(api).toHaveBeenCalledWith('/streams/rec/recording', { method: 'DELETE' })
  })

  it('shows the recording again when it was not deleted', async () => {
    const snackbar = await mountSuspended(AppSnackbar)
    const wrapper = await mountSuspended(Recordings)
    const { promise, reject } = Promise.withResolvers<void>()
    api.mockReturnValueOnce(promise)
    await wrapper.findAll('article > .actions > button').at(-1)!.trigger('click')
    await confirm(wrapper)
    expect(wrapper.find('article').exists()).toBe(false)
    expect(snackbar.text()).toContain('Usunięto nagranie „Noc w lesie”.')

    reject({ status: 500 })
    await vi.waitFor(() => expect(wrapper.find('article').exists()).toBe(true))
    expect(snackbar.text()).toContain('Nie udało się usunąć nagrania.')
  })

  it('has nothing to play or change while the recording is not ready', async () => {
    recordings = [{ ...recording, status: 'processing', durationMs: null }]
    const wrapper = await mountSuspended(Recordings)
    expect(wrapper.get('article').text()).toContain('Przygotowujemy nagranie')
    expect(wrapper.find('article a, article button').exists()).toBe(false)
  })
})
