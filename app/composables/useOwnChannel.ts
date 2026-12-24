/** `GET /users/me/channel`. `null` before the user creates one. */
export function useOwnChannel() {
  const api = useSessionApi()
  return () => api<OwnChannel | null>('/users/me/channel')
}
