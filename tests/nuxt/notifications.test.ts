import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { NotificationsMenu } from '#components'

import { createUser } from './createUser'
import { FakeEventSource, stubServerEvents } from './stubServerEvents'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const started = {
  streamId: 'stream',
  title: 'Noc w lesie',
  startedAt: '2026-12-24T18:00:00.000Z',
  owner: { id: 'marta', username: 'marta', avatar_key: null, avatar_placeholder: null }
}

let menu: Awaited<ReturnType<typeof mountSuspended>>

beforeEach(() => {
  api.mockReset()
  stubServerEvents()
  useUserStore().user = null
  useUserStore().user = createUser()
})
afterEach(() => {
  menu.unmount()
  vi.unstubAllGlobals()
})

async function open(saved: UserNotification[], change: () => Promise<unknown> = async () => undefined) {
  api.mockImplementation((_path: string, options?: { method?: string }) =>
    options?.method === 'PUT' ? change() : Promise.resolve(saved)
  )
  menu = await mountSuspended(NotificationsMenu)
  await flushPromises()
}

const isUnread = (count: number) => menu.find(`[aria-label="Powiadomienia, nowe: ${count}"]`).exists()
const closeList = async () => {
  await menu.get('[popover]').trigger('toggle', { newState: 'closed' })
  await flushPromises()
}

it('shows what came while the user was away, without announcing it', async () => {
  await open([{ ...started, isRead: false }])
  expect(menu.get('ul').text()).toContain('Noc w lesie')
  expect(isUnread(1)).toBe(true)
  expect(menu.find('.toast').exists()).toBe(false)

  // They stay marked as new for as long as the list is open.
  await menu.get('[popover]').trigger('toggle', { newState: 'open' })
  expect(isUnread(1)).toBe(true)

  await closeList()
  expect(api).toHaveBeenCalledWith('/notifications/read', { method: 'PUT' })
  expect(menu.find('[aria-label="Powiadomienia"]').exists()).toBe(true)
})

it('announces a new one and adds it on top, only once', async () => {
  await open([{ ...started, isRead: true }])
  const event = JSON.stringify({ ...started, streamId: 'next', title: 'Poranek' })
  FakeEventSource.all[0]!.send('stream_started', event)
  FakeEventSource.all[0]!.send('stream_started', event)
  await flushPromises()

  expect(menu.get('.toast').text()).toContain('Poranek')
  expect(menu.findAll('li')).toHaveLength(2)
  expect(menu.get('li').text()).toContain('Poranek')
  expect(isUnread(1)).toBe(true)
})

it('keeps them as new when the backend fails', async () => {
  await open([{ ...started, isRead: false }], () => Promise.reject(new Error('unavailable')))
  await closeList()
  expect(isUnread(1)).toBe(true)
})

it('forgets them when somebody else signs in', async () => {
  await open([{ ...started, isRead: false }])
  useUserStore().user = createUser({ id: 'next' })
  await flushPromises()
  expect(menu.findAll('li')).toHaveLength(0)
  expect(isUnread(1)).toBe(false)
})
