import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => vi.restoreAllMocks())

const ingest = { server: 'rtmps://ingest.example', streamKey: 'secret-key' }

it('keeps only what the frontend needs', () => {
  const response = { ...ingest, addedLater: true }

  expect(parseResponse(channelIngestSchema, response)).toEqual(ingest)
})

it('refuses an answer of another shape and says where it differs, without the values', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const response = { streamKey: ingest.streamKey } as ChannelIngest

  expect(() => parseResponse(channelIngestSchema, response)).toThrow()
  expect(log.mock.lastCall?.[0]).toContain('server')
  expect(log.mock.lastCall?.[0]).not.toContain(ingest.streamKey)
})
