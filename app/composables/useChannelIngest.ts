/** `GET /channels/:channelId/ingest`. Only for the owner. */
export function useChannelIngest() {
  const api = useSessionApi()
  return async (channelId: string) => {
    const response = await api<ChannelIngest>(`/channels/${channelId}/ingest`)
    return parseResponse(channelIngestSchema, response)
  }
}
