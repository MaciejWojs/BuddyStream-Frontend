/** `GET /streams`: everything that is live, most watched first. MOCK, the backend has no such endpoint yet. */
export function useStreams() {
  const api = useSampleApi()
  return () => api<StreamSummary[]>('/streams')
}
