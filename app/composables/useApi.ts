/** `$fetch` for the backend. During SSR it passes on the cookies of the visitor. */
export function useApi() {
  return $fetch.create({
    baseURL: useRuntimeConfig().public.apiBase,
    credentials: 'include',
    headers: useRequestHeaders(['cookie'])
  })
}
