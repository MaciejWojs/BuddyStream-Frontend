export interface ChannelIngest {
  server: string
  /** Whoever has it can broadcast on the channel. */
  streamKey: string
}

/** `GET /channels/:channelId/ingest`. Only for the owner. */
export function useChannelIngest() {
  const api = useSessionApi()
  return (channelId: string) => api<ChannelIngest>(`/channels/${channelId}/ingest`)
}
