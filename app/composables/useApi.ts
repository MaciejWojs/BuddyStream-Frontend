import { v7 as createId } from 'uuid'

const TIMEOUT_MS = 30_000

/** Requests to the backend. During SSR they carry the cookies of the visitor. */
export function useApi() {
  const config = useRuntimeConfig()
  const event = useRequestEvent()
  const send = $fetch.create({
    baseURL: (import.meta.server && config.apiBase) || config.public.apiBase,
    credentials: 'include',
    headers: useRequestHeaders(['cookie']),
    onRequest({ options }) {
      // Renewed during this SSR, so the cookie of the visitor is out of date.
      const accessToken = event?.context.accessToken
      if (accessToken) options.headers.set('cookie', `accessToken=${accessToken}`)
      // Without an answer a change shown at once would never be taken back. A file may take longer to send.
      if (!(options.body instanceof FormData)) options.signal = AbortSignal.timeout(TIMEOUT_MS)
      // The backend processes a request sent again with the same key only once.
      if (options.method === 'POST' && !options.headers.has('idempotency-key')) {
        options.headers.set('idempotency-key', `"${createId()}"`)
      }
    }
  })
  return createApi(send)
}
