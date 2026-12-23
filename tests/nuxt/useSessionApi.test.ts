import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn<(request: string | Request) => Promise<Response>>()

const answer = (status: number, body: object = {}) => Promise.resolve(Response.json(body, { status }))
const getPaths = () =>
  fetchMock.mock.calls.map(([request]) => new URL(typeof request === 'string' ? request : request.url).pathname)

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

    await expect(useSessionApi()('/channels', { method: 'POST' })).resolves.toEqual({ id: 'channel' })
    expect(getPaths()).toEqual(['/api/v1/channels', '/api/v1/auth/refresh', '/api/v1/channels'])
  })

  it('does not repeat a request with invalid data', async () => {
    fetchMock.mockReturnValueOnce(answer(422, { cause: [{ field: 'title' }] }))

    await expect(useSessionApi()('/channels', { method: 'POST' })).rejects.toMatchObject({ status: 422 })
    expect(getPaths()).toEqual(['/api/v1/channels'])
  })

  it('gives up when the session cannot be renewed', async () => {
    fetchMock.mockImplementation(() => answer(401))

    await expect(useSessionApi()('/channels', { method: 'POST' })).rejects.toMatchObject({ status: 401 })
    expect(getPaths()).toEqual(['/api/v1/channels', '/api/v1/auth/refresh'])
  })
})
