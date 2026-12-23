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

export interface ChannelSummary {
  owner: UserSummary
  followers: number
}

export interface ChannelDetails extends ChannelSummary {
  stream: StreamSummary | null
  recordings: Recording[]
}
