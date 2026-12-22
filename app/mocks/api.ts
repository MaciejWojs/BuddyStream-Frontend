import { mockUser, OWN_STREAM_ID } from './data'

/** Answers the endpoints that the backend does have, so that the app also runs without it (`bun run dev:mock`). */
export async function mockApi(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}) {
  const image = body instanceof FormData && URL.createObjectURL(body.get('image') as File)

  switch (`${method} ${path}`) {
    case 'GET /auth/me':
      return mockUser
    case 'PATCH /users/me/username':
    case 'PATCH /users/me/email':
      return Object.assign(mockUser, body)
    case 'PUT /users/me/avatar':
      return Object.assign(mockUser, { avatar_key: image })
    case 'POST /channels':
      return { id: 'mock-channel', ownerId: mockUser.id, createdAt: new Date().toISOString() }
    case 'GET /channels/mock-channel/ingest':
      return { server: 'rtmps://ingest.buddystream.example/app/', streamKey: 'przykladowy-klucz-transmisji' }
    case 'POST /channels/mock-channel/streams':
      return {
        id: OWN_STREAM_ID,
        channelId: 'mock-channel',
        status: 'ready',
        createdAt: new Date().toISOString(),
        ...(body as StreamBody)
      }
    case `PUT /streams/${OWN_STREAM_ID}/thumbnail`:
      return { thumbnail_key: image, thumbnail_placeholder: null }
    default:
      return {}
  }
}
