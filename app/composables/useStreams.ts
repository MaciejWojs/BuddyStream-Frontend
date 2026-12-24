/** `GET /streams`: everything that is live, most watched first. */
export function useStreams() {
  const api = useApi()
  return () => api<StreamSummary[]>('/streams')
}
