/** `PATCH /users/me/username` */
export function useChangeUsername() {
  const api = useSessionApi()
  return (body: Pick<RegisterBody, 'username'>) => api<User>('/users/me/username', { method: 'PATCH', body })
}
