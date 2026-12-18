import { createOwnStream, OWN_STREAM_ID, streams } from '~/mocks/data'

/** `GET /streams/:streamId`. MOCK, the backend has no such endpoint yet. */
export function useStream() {
  const { user } = storeToRefs(useUserStore())

  return async (id: string) => (id === OWN_STREAM_ID && user.value
    ? createOwnStream(user.value)
    : streams.find(stream => stream.id === id) ?? null)
}
