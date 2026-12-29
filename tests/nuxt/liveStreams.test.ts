import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

const { list } = vi.hoisted(() => ({ list: vi.fn() }))
mockNuxtImport('useStreamsApi', () => () => ({ list }))

const stream: LiveStream = {
  id: 'one',
  title: 'Noc w lesie',
  description: '',
  status: 'live',
  startedAt: '2026-12-24T11:12:49.000Z',
  viewers: 3,
  followers: 5,
  owner: { id: 'owner', username: 'marta', avatar_key: null, avatar_placeholder: null },
  thumbnail_key: null,
  thumbnail_placeholder: null
}

it('keeps the last list of streams when the backend does not answer', async () => {
  const store = useLiveStreamsStore()
  list.mockResolvedValueOnce([stream])
  await store.load()
  list.mockRejectedValueOnce(new Error('offline'))
  await store.load()

  expect(store.items).toEqual([stream])
  expect(store.failed).toBe(true)
})
