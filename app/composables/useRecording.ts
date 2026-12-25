/** `GET /recordings/:recordingId` with the chat. MOCK, the backend has no such endpoint yet. */
export function useRecording() {
  const api = useSampleApi()
  return (id: string) => api<(Recording & { messages: ChatMessage[] }) | null>(`/recordings/${id}`)
}
