export interface Channel {
  id: string
  ownerId: string
  createdAt: string
}

export interface ChannelIngest {
  server: string
  /** Whoever has it can broadcast on the channel. */
  streamKey: string
}

/** With the stream that has not ended. */
export interface OwnChannel extends Channel {
  stream: OwnStream | null
}

export interface ChannelSummary {
  owner: UserSummary
  followers: number
}

export interface ChannelDetails extends ChannelSummary {
  stream: StreamSummary | null
  /** MOCK: the backend has none yet. */
  recordings?: Recording[]
}
