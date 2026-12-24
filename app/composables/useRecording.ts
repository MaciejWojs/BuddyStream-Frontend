/** `GET /recordings/:recordingId` with the chat. MOCK: the backend has none yet, so without mocks it finds nothing. */
export function useRecording() {
  const { mocks } = useRuntimeConfig().public
  const api = useSampleApi()
  return async (id: string) =>
    mocks ? api<(Recording & { messages: ChatMessage[] }) | null>(`/recordings/${id}`) : null
}
