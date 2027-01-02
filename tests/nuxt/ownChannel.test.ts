import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

import { createUser } from './createUser'

const { getOwn } = vi.hoisted(() => ({ getOwn: vi.fn() }))
mockNuxtImport('useChannelsApi', () => () => ({ getOwn }))

it('never shows the stream of the previous user, even when their answer comes late', async () => {
  const store = useOwnChannelStore()
  await store.load()
  expect(getOwn).not.toHaveBeenCalled()

  useUserStore().user = createUser()
  getOwn.mockResolvedValue({ stream: { id: 'stream', status: 'live' } })
  await store.load()
  expect(store.live).toBe(true)

  const late = store.load()
  useUserStore().user = createUser({ id: 'next' })
  await late
  expect(store.channel).toBeUndefined()
  expect(store.live).toBe(false)
})
