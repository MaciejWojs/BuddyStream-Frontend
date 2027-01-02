import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, expect, it, vi } from 'vitest'

import { createUser } from './createUser'

const { getOwnChannel, getIngest } = vi.hoisted(() => ({ getOwnChannel: vi.fn(), getIngest: vi.fn() }))
mockNuxtImport('useChannelsApi', () => () => ({ getOwn: getOwnChannel, getIngest }))
mockNuxtImport('useStreamsApi', () => () => ({ publish: vi.fn() }))

const channel = {
  id: 'channel',
  updatedAt: null,
  publishing: { streams: false, recordings: false },
  stream: { id: 'stream', status: 'live', privateUntil: null }
}

beforeEach(() => {
  useUserStore().user = null
  useUserStore().user = createUser()
})

async function openStudio() {
  let studio!: Awaited<ReturnType<typeof useStudio>>
  await mountSuspended({
    async setup() {
      studio = await useStudio()
      return () => null
    }
  })
  return studio
}

it('does not show the old key when the new one cannot be read', async () => {
  getOwnChannel.mockResolvedValueOnce(channel)
  getIngest.mockResolvedValueOnce({ server: 'rtmps://ingest.example', streamKey: 'old' })
  const studio = await openStudio()
  await vi.waitFor(() => expect(studio.ingest.value?.streamKey).toBe('old'))

  getOwnChannel.mockResolvedValue({ ...channel, updatedAt: '2026-12-31T12:00:00.000Z' })
  getIngest.mockRejectedValueOnce({ status: 409, data: { code: 'channel.video.not_configured' } })
  await studio.publish()

  await vi.waitFor(() => expect(studio.ingestFailure.value).toContain('nie ma też klucza'))
  expect(studio.ingest.value).toBeUndefined()
  expect(getIngest).toHaveBeenCalledTimes(2)
  expect(getIngest).toHaveBeenLastCalledWith('channel')
})

it.each([
  { name: 'says why a stream that stayed private has ended', privateUntil: '2026-01-01T00:00:00.000Z', shown: true },
  { name: 'says nothing when the streamer ends it earlier', privateUntil: '2100-01-01T00:00:00.000Z', shown: false }
])('$name', async ({ privateUntil, shown }) => {
  const { message } = useSnackbar()
  message.value = null as typeof message.value
  clearNuxtData('own-channel')
  getIngest.mockResolvedValue({ server: 'rtmps://ingest.example', streamKey: 'key' })
  getOwnChannel.mockResolvedValue({ ...channel, stream: { ...channel.stream, privateUntil } })
  const studio = await openStudio()
  expect(studio.stream.value?.publishedAt).toBeFalsy()

  getOwnChannel.mockResolvedValue({ ...channel, stream: null })
  await studio.publish()

  await vi.waitFor(() => expect(studio.stream.value).toBeNull())
  expect(message.value?.text.includes('trwała za długo') ?? false).toBe(shown)
})
