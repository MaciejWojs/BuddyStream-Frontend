/** `POST /auth/refresh`. Returns the new access token, which is also set as a cookie. */
export function useRefresh() {
  const api = useApi()
  const responseCookie = useResponseHeader('set-cookie')

  return async () => {
    const { headers, _data } = await api.raw<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
    // During SSR the cookie reaches the server, so hand it over to the browser.
    if (import.meta.server) responseCookie.value = headers.get('set-cookie') ?? undefined
    return _data!.accessToken
  }
}
