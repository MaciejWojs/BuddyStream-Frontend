/** `PATCH /users/me/email` */
export function useChangeEmail() {
  const api = useSessionApi()
  return (body: Pick<RegisterBody, 'email'>) => api<User>('/users/me/email', { method: 'PATCH', body })
}
