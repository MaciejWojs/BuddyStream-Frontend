/** `GET /recordings/:streamId`. */
export function useRecording() {
  const api = useApi()
  return (id: string) => api<RecordingDetails>(`/recordings/${id}`)
}
