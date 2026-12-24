/** `GET /recordings/:streamId`. Only the sample recordings have the chat. */
export function useRecording() {
  const api = useApi()
  return (id: string) => api<RecordingDetails & { messages?: ChatMessage[] }>(`/recordings/${id}`)
}
