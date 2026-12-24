/** `GET /channels/:username` */
export function useChannel() {
  const api = useApi()
  return (username: string) => api<ChannelPage & Partial<Recorded>>(`/channels/${encodeURIComponent(username)}`)
}
