import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useApi', () => () => api)

it('keeps the last list of streams when the backend does not answer', async () => {
  const store = useLiveStreamsStore()
  api.mockResolvedValueOnce([{ id: 'one' }])
  await store.load()
  api.mockRejectedValueOnce(new Error('offline'))
  await store.load()

  expect(store.items).toEqual([{ id: 'one' }])
  expect(store.failed).toBe(true)
})
