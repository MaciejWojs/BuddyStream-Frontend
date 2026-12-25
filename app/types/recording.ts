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

/** MOCK: the backend has no recordings yet. */
export interface Recorded {
  recordings: Recording[]
}
