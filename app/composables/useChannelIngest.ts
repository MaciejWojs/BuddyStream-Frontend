/** `GET /channels/:channelId/ingest`. Only for the owner. */
export function useChannelIngest() {
  const api = useSessionApi()
  return (channelId: string) => api<ChannelIngest>(`/channels/${channelId}/ingest`)
}
