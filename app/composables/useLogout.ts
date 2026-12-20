/** `POST /auth/logout` */
export function useLogout() {
  const api = useApi()
  // An expired session is answered with an error, but it is signed out all the same.
  return () => api('/auth/logout', { method: 'POST', ignoreResponseError: true })
}
