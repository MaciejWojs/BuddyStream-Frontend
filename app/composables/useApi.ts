import { mockApi } from '~/mocks/api'

/** `$fetch` for the backend. During SSR it passes on the cookies of the visitor. */
export function useApi() {
  const config = useRuntimeConfig()
  if (config.public.mocks) return mockApi as unknown as typeof $fetch

  return $fetch.create({
    baseURL: (import.meta.server && config.apiBase) || config.public.apiBase,
    credentials: 'include',
    headers: useRequestHeaders(['cookie'])
  })
}
