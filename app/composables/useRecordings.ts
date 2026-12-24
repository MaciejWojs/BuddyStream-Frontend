/** `GET /recordings`, newest first. */
export function useRecordings() {
  const api = useApi()
  return () => api<Recording[]>('/recordings')
}
