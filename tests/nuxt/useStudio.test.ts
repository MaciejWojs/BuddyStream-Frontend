import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

const { getOwnChannel, getIngest } = vi.hoisted(() => ({ getOwnChannel: vi.fn(), getIngest: vi.fn() }))
mockNuxtImport('useOwnChannel', () => () => getOwnChannel)
mockNuxtImport('useChannelIngest', () => () => getIngest)
mockNuxtImport('useEndStream', () => () => vi.fn())

it('does not show the old key when the new one cannot be read', async () => {
  getOwnChannel.mockResolvedValueOnce({ id: 'channel', stream: { id: 'stream' } })
  getIngest.mockResolvedValueOnce({ server: 'rtmps://ingest.example', streamKey: 'old' })
  let studio!: Awaited<ReturnType<typeof useStudio>>
  await mountSuspended({
    async setup() {
      studio = await useStudio()
      return () => null
    }
  })
  await vi.waitFor(() => expect(studio.ingest.value?.streamKey).toBe('old'))

  getOwnChannel.mockResolvedValue({ id: 'channel', stream: null })
  getIngest.mockRejectedValueOnce({ status: 409, data: { code: 'channel.video.not_configured' } })
  await studio.end()

  await vi.waitFor(() => expect(studio.ingestFailure.value).toContain('nie ma też klucza'))
  expect(studio.ingest.value).toBeUndefined()
  expect(getIngest).toHaveBeenCalledTimes(2)
  expect(getIngest).toHaveBeenLastCalledWith('channel')
})
