import { createOwnStream, OWN_STREAM_ID, streams } from '~/mocks/data'

export interface StreamDetails extends Omit<StreamSummary, 'viewers' | 'startedAt' | 'followers'> {
  startedAt: string | null
  /** Only while the stream is live. */
  playbackUrl?: string | null
  /** MOCK: the backend counts neither of these yet. */
  viewers?: number
  followers?: number
}

/** `GET /streams/:streamId`. The home page still shows sample streams, so their addresses have to work as well. */
export function useStream() {
  const { user } = storeToRefs(useUserStore())
  const api = useApi()

  return async (id: string): Promise<StreamDetails> => {
    if (id === OWN_STREAM_ID && user.value) return createOwnStream(user.value)
    return streams.find(stream => stream.id === id) ?? (await api<StreamDetails>(`/streams/${id}`))
  }
}
