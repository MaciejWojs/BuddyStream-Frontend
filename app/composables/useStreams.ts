import { streams } from '~/mocks/data'

export interface UserSummary {
  id: string
  username: string
  avatar_key: string | null
  avatar_placeholder: string | null
}

export interface StreamSummary {
  id: string
  title: string
  description: string
  status: Stream['status']
  thumbnail_key: string | null
  thumbnail_placeholder: string | null
  viewers: number
  startedAt: string
  owner: UserSummary
  followers: number
}

/** `GET /streams`: everything that is live, most watched first. MOCK, the backend has no such endpoint yet. */
export function useStreams() {
  return async () => streams.filter(stream => stream.status === 'live').sort((a, b) => b.viewers - a.viewers)
}
