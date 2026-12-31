/** `POST /auth/refresh`. The new access token is set as a cookie. A user blocked in the meantime is signed out. */
export function useRefresh() {
  const { send } = useApi()
  const nuxtApp = useNuxtApp()
  const event = useRequestEvent()
  const responseCookie = useResponseHeader('set-cookie')

  async function leaveBlocked() {
    const { user } = storeToRefs(useUserStore())
    // Several connections may learn it at once.
    if (!user.value) return
    user.value = null
    useSnackbar().show(translate('errors.accountBlocked'))
    await navigateTo('/login')
  }

  return async () => {
    const { headers, _data } = await send.raw<unknown>('/auth/refresh', { method: 'POST' }).catch(async error => {
      if (readApiError(error).code === 'auth.account.blocked') await nuxtApp.runWithContext(leaveBlocked)
      throw error
    })
    if (!event) return
    // During SSR the cookie reaches the server, so hand it over to the browser and use it in the next requests.
    responseCookie.value = headers.get('set-cookie') ?? undefined
    const { accessToken } = parseResponse(sessionSchema, _data)
    event.context.accessToken = accessToken
  }
}
