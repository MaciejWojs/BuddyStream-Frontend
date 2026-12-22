/** `useApi` for signed-in users in the browser. Renews an expired access token and sends the request again. */
export function useSessionApi() {
  if (useRuntimeConfig().public.mocks) return useApi()

  const refresh = useRefresh()

  return useApi().create({
    retry: 1,
    retryStatusCodes: [401, 422],
    async onResponseError({ response, options }) {
      // The cookie expires together with the token, and a missing cookie is a validation error.
      const expired =
        response.status === 401 ||
        response._data?.cause?.some?.((issue: { field: string }) => issue.field === 'accessToken')
      if (expired) await refresh()
      else options.retry = false
    }
  })
}
