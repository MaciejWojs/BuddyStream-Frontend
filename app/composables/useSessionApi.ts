/** `useApi` for signed-in users. Sends the request again after renewing an expired access token or losing the connection. */
export function useSessionApi() {
  const refresh = useRefresh()
  const { send } = useApi()

  const sendAgain = send.create({
    retry: 1,
    // 500 also stands for no answer at all.
    retryStatusCodes: [401, 422, 500],
    retryDelay: ({ response }) => (response ? 0 : 1000),
    onRequestError({ options }) {
      // Only `POST` has a key that keeps it from being done twice.
      if (options.method !== 'POST') options.retry = false
    },
    async onResponseError({ response, options }) {
      // The cookie expires together with the token, and a missing cookie is a validation error.
      const expired =
        response.status === 401 ||
        response._data?.cause?.some?.((issue: { field: string }) => issue.field === 'accessToken')
      if (expired) await refresh()
      else options.retry = false
    }
  })
  return createApi(sendAgain)
}
