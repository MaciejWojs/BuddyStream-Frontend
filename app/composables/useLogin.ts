/** `POST /auth/login`. Sets the session cookies. */
export function useLogin() {
  const api = useApi()
  return (body: LoginBody) => api('/auth/login', { method: 'POST', body })
}
