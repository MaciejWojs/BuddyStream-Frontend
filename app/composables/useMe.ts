/** `GET /auth/me` */
export function useMe() {
  const api = useSessionApi()
  return () => api<User>('/auth/me')
}
