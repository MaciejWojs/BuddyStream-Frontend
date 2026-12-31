import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn<(request: string | Request, options?: RequestInit) => Promise<Response>>()

const answer = (status: number, body: object = {}) => Promise.resolve(Response.json(body, { status }))
const getPaths = () =>
  fetchMock.mock.calls.map(([request]) => new URL(typeof request === 'string' ? request : request.url).pathname)
const getKeys = () => fetchMock.mock.calls.map(([, options]) => new Headers(options?.headers).get('idempotency-key'))

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

describe('useSessionApi', () => {
  it.each([
    { name: 'the token is refused', status: 401, body: { message: 'Unauthorized' } },
    { name: 'the cookie is gone', status: 422, body: { cause: [{ field: 'accessToken' }] } }
  ])('renews the session and repeats the request when $name', async ({ status, body }) => {
    fetchMock
      .mockReturnValueOnce(answer(status, body))
      .mockReturnValueOnce(answer(200, { accessToken: 'new' }))
      .mockReturnValueOnce(answer(200, { id: 'channel' }))

    await expect(useSessionApi().send('/channels', { method: 'POST' })).resolves.toEqual({ id: 'channel' })
    expect(getPaths()).toEqual(['/api/v1/channels', '/api/v1/auth/refresh', '/api/v1/channels'])
  })

  it('does not repeat a request with invalid data', async () => {
    fetchMock.mockReturnValueOnce(answer(422, { cause: [{ field: 'title' }] }))

    await expect(useSessionApi().send('/channels', { method: 'POST' })).rejects.toMatchObject({ status: 422 })
    expect(getPaths()).toEqual(['/api/v1/channels'])
  })

  it('sends a POST again with the same key when the connection is lost', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('network')).mockReturnValueOnce(answer(201, { id: 'channel' }))

    await expect(useSessionApi().send('/channels', { method: 'POST' })).resolves.toEqual({ id: 'channel' })
    const [first, second] = getKeys()
    expect(first).toMatch(/^"[\da-f-]{36}"$/)
    expect(second).toBe(first)
  })

  it('gives every request its own key', async () => {
    fetchMock.mockImplementation(() => answer(200))
    const { send } = useSessionApi()
    await send('/channels', { method: 'POST' }).catch(() => {})
    await send('/channels', { method: 'POST' }).catch(() => {})

    const [first, second] = getKeys()
    expect(second).not.toBe(first)
  })

  it('does not repeat other methods when the connection is lost', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('network'))

    await expect(useSessionApi().send('/streams/1', { method: 'DELETE' })).rejects.toThrow()
    expect(getKeys()).toEqual([null])
  })

  it('does not repeat a request that the backend has failed', async () => {
    fetchMock.mockReturnValueOnce(answer(500))

    await expect(useSessionApi().send('/channels', { method: 'POST' })).rejects.toMatchObject({ status: 500 })
    expect(getPaths()).toEqual(['/api/v1/channels'])
  })

  it('stops waiting for an answer, but not for a file to be sent', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort(new Error('timeout')))
    fetchMock.mockImplementation(async (_request, options) => {
      options?.signal?.throwIfAborted()
      return answer(200)
    })
    const { send } = useSessionApi()

    await expect(send('/streams/1', { method: 'DELETE' })).rejects.toThrow('timeout')
    await expect(send('/users/me/avatar', { method: 'PUT', body: new FormData() })).resolves.toEqual({})
    timeout.mockRestore()
  })

  it('gives up when the session cannot be renewed', async () => {
    fetchMock.mockImplementation(() => answer(401))

    await expect(useSessionApi().send('/channels', { method: 'POST' })).rejects.toMatchObject({ status: 401 })
    expect(getPaths()).toEqual(['/api/v1/channels', '/api/v1/auth/refresh'])
  })
})
