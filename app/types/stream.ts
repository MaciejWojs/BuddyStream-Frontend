export interface Stream {
  id: string
  channelId: string
  title: string
  description: string
  status: 'ready' | 'live' | 'ended'
  createdAt: string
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

export interface StreamDetails extends Omit<StreamSummary, 'startedAt'> {
  startedAt: string | null
  /** Only while the stream is live. */
  playbackUrl?: string | null
}

export interface OwnStream extends Stream {
  startedAt: string | null
  thumbnail_key: string | null
  thumbnail_placeholder: string | null
}

export interface StreamThumbnail {
  thumbnail_key: string
  thumbnail_placeholder: string
}
