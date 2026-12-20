export interface User {
  id: string
  username: string
  email: string
  avatar_key: string | null
  avatar_placeholder: string | null
  createdAt: string
  updatedAt: string | null
}

/** `GET /auth/me`. Renews an expired access token. */
export function useMe() {
  const api = useApi()
  const refresh = useRefresh()

  async function refreshAndRetry() {
    const accessToken = await refresh()
    // The browser already has the new cookie, the server has to send it itself.
    return api<User>('/auth/me', import.meta.server ? { headers: { cookie: `accessToken=${accessToken}` } } : {})
  }

  return () => api<User>('/auth/me').catch(refreshAndRetry)
}
