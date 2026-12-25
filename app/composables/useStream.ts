import { createOwnStream, OWN_STREAM_ID, streams } from '~/mocks/data'

/** `GET /streams/:streamId`. The home page still shows sample streams, so their addresses have to work as well. */
export function useStream() {
  const { user } = storeToRefs(useUserStore())
  const api = useApi()

  return async (id: string): Promise<StreamDetails> => {
    if (id === OWN_STREAM_ID && user.value) return createOwnStream(user.value)
    return streams.find(stream => stream.id === id) ?? (await api<StreamDetails>(`/streams/${id}`))
  }
}
