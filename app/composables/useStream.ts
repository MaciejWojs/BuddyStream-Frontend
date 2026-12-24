/** `GET /streams/:streamId` */
export function useStream() {
  const api = useApi()
  return (id: string) => api<StreamDetails>(`/streams/${id}`)
}
