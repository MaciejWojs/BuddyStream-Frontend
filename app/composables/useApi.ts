import { mockApi } from '~/mocks/api'

/** `$fetch` for the backend. During SSR it passes on the cookies of the visitor. */
export function useApi() {
  if (useRuntimeConfig().public.mocks) return mockApi as unknown as typeof $fetch

  return $fetch.create({
    baseURL: useRuntimeConfig().public.apiBase,
    credentials: 'include',
    headers: useRequestHeaders(['cookie'])
  })
}
