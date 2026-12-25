/** `GET /recordings`, newest first. MOCK: the backend has none yet, so without mocks the list is empty. */
export function useRecordings() {
  const { mocks } = useRuntimeConfig().public
  const api = useSampleApi()
  return async () => (mocks ? api<Recording[]>('/recordings') : [])
}
