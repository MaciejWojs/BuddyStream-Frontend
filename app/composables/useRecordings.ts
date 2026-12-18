import { recordings } from '~/mocks/data'

export interface Recording {
  id: string
  title: string
  description: string
  thumbnail_key: string | null
  thumbnail_placeholder: string | null
  /** In seconds. */
  duration: number
  likes: number
  recordedAt: string
  owner: UserSummary
  followers: number
}

/** `GET /recordings`, newest first. MOCK, the backend has no such endpoint yet. */
export function useRecordings() {
  return async () => recordings
}
