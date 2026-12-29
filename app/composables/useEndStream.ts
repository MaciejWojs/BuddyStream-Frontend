/** `POST /streams/:streamId/end`. For the owner, and for those who may do it to anybody. */
export function useEndStream() {
  const api = useSessionApi()
  return (id: string) => api(`/streams/${id}/end`, { method: 'POST' })
}
