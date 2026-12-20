export interface Channel {
  id: string
  ownerId: string
  createdAt: string
}

/** `POST /channels`. A user can have one channel. */
export function useCreateChannel() {
  const api = useSessionApi()
  return () => api<Channel>('/channels', { method: 'POST' })
}
