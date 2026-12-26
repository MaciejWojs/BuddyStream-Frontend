import { createOwnStream, mockUser } from './data'
import { sampleApi } from './samples'

let ownChannel: OwnChannel | null = null

/** Answers the endpoints that the backend does have, so that the app also runs without it (`bun run dev:mock`). */
export async function mockApi(
  path: string,
  { method = 'GET', query, body }: { method?: string; query?: { q: string }; body?: unknown } = {}
) {
  const image = body instanceof FormData && URL.createObjectURL(body.get('image') as File)

  switch (`${method} ${path}`) {
    case 'GET /auth/me':
      return mockUser
    case 'PATCH /users/me/username':
    case 'PATCH /users/me/email':
      return Object.assign(mockUser, body)
    case 'PUT /users/me/avatar':
      return Object.assign(mockUser, { avatar_key: image })
    case 'GET /users/me/permissions':
    case 'GET /statistics/months':
      return []
    case 'GET /users/me/channel':
      return structuredClone(ownChannel)
    case 'POST /channels':
      return (ownChannel = {
        id: 'mock-channel',
        ownerId: mockUser.id,
        createdAt: new Date().toISOString(),
        stream: null
      })
    case 'GET /channels/mock-channel/ingest':
      return { server: 'rtmps://ingest.buddystream.example/app/', streamKey: 'przykladowy-klucz-transmisji' }
    case 'POST /channels/mock-channel/streams':
      return (ownChannel!.stream = {
        ...createOwnStream(mockUser),
        channelId: 'mock-channel',
        createdAt: new Date().toISOString(),
        ...(body as StreamBody)
      })
    case `PATCH /streams/${SAMPLE_OWN_STREAM}`:
      return Object.assign(ownChannel!.stream!, body)
    case `PUT /streams/${SAMPLE_OWN_STREAM}/thumbnail`:
      return Object.assign(ownChannel!.stream!, { thumbnail_key: image, thumbnail_placeholder: null })
    case `POST /streams/${SAMPLE_OWN_STREAM}/end`:
      ownChannel!.stream = null
      return
    default:
      return sampleApi(path, { method, query, body: body as { username: string } })
  }
}
