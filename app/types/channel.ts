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

export interface ChannelDetails {
  owner: UserSummary
  followers: number
  stream: StreamSummary | null
  recordings: Recording[]
}
