/** `GET /recordings`, newest first. MOCK, the backend has no such endpoint yet. */
export function useRecordings() {
  const api = useSampleApi()
  return () => api<Recording[]>('/recordings')
}
