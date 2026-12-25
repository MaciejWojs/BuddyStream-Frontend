import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { NotificationsMenu } from '#components'

import { createUser } from './createUser'
import { FakeEventSource, stubServerEvents } from './stubServerEvents'

const started = {
  streamId: 'stream',
  title: 'Noc w lesie',
  startedAt: '2026-12-24T18:00:00.000Z',
  owner: { id: 'marta', username: 'marta', avatar_key: null, avatar_placeholder: null }
}

beforeEach(() => {
  sessionStorage.clear()
  stubServerEvents()
  useUserStore().user = createUser()
})
afterEach(() => vi.unstubAllGlobals())

it('remembers the notifications and which of them are read', async () => {
  const first = await mountSuspended(NotificationsMenu)
  await flushPromises()
  FakeEventSource.all[0]!.send('stream_started', JSON.stringify(started))
  await flushPromises()
  first.unmount()

  const again = await mountSuspended(NotificationsMenu)
  await flushPromises()
  expect(again.get('ul').text()).toContain('Noc w lesie')
  expect(again.find('[aria-label="Powiadomienia, nowe: 1"]').exists()).toBe(true)
  // It is not announced a second time.
  expect(again.find('.toast').exists()).toBe(false)
  await again.get('[popover]').trigger('toggle', { newState: 'closed' })
  again.unmount()

  const read = await mountSuspended(NotificationsMenu)
  await flushPromises()
  expect(read.findAll('li')).toHaveLength(1)
  expect(read.find('[aria-label="Powiadomienia"]').exists()).toBe(true)
})
