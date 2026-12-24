/** `POST /auth/refresh`. The new access token is set as a cookie. */
export function useRefresh() {
  const api = useApi()
  const event = useRequestEvent()
  const responseCookie = useResponseHeader('set-cookie')

  return async () => {
    const { headers, _data } = await api.raw<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
    if (!event) return
    // During SSR the cookie reaches the server, so hand it over to the browser and use it in the next requests.
    responseCookie.value = headers.get('set-cookie') ?? undefined
    event.context.accessToken = _data!.accessToken
  }
}
