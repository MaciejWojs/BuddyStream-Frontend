/** `PATCH /streams/:streamId`. Works also while the stream is live. */
export function useChangeStreamDetails() {
  const api = useSessionApi()
  return (streamId: string, body: StreamBody) => api<Stream>(`/streams/${streamId}`, { method: 'PATCH', body })
}
