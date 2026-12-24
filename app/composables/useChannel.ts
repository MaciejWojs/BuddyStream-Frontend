/** `GET /channels/:username` */
export function useChannel() {
  const api = useApi()
  return (username: string) => api<ChannelDetails>(`/channels/${encodeURIComponent(username)}`)
}
