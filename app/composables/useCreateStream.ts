/** `POST /channels/:channelId/streams`. A channel can have one stream that has not ended. */
export function useCreateStream() {
  const api = useSessionApi()
  return (channelId: string, body: StreamBody) =>
    api<Stream>(`/channels/${channelId}/streams`, { method: 'POST', body })
}
