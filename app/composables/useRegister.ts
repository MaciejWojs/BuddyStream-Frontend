/** `POST /auth/register`. Does not sign in. */
export function useRegister() {
  const api = useApi()
  return (body: RegisterBody) => api('/auth/register', { method: 'POST', body })
}
