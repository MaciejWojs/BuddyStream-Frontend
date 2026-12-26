import { v7 as createId } from 'uuid'

/** `$fetch` for the backend. During SSR it passes on the cookies of the visitor. */
export function useApi() {
  const config = useRuntimeConfig()
  if (config.public.mocks) {
    const mock = async (path: string, options?: object) => (await import('~/mocks/api')).mockApi(path, options)
    return mock as unknown as typeof $fetch
  }

  const event = useRequestEvent()
  return $fetch.create({
    baseURL: (import.meta.server && config.apiBase) || config.public.apiBase,
    credentials: 'include',
    headers: useRequestHeaders(['cookie']),
    onRequest({ options }) {
      // Renewed during this SSR, so the cookie of the visitor is out of date.
      const accessToken = event?.context.accessToken
      if (accessToken) options.headers.set('cookie', `accessToken=${accessToken}`)
      // The backend processes a request sent again with the same key only once.
      if (options.method === 'POST' && !options.headers.has('idempotency-key')) {
        options.headers.set('idempotency-key', `"${createId()}"`)
      }
    }
  })
}
