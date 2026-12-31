/** Address of a page that the signed-in user puts over their picture in OBS. The backend serves it. */
export function useOverlayAddress(page: 'alerts' | 'chat') {
  const { user } = storeToRefs(useUserStore())
  const { apiBase } = useRuntimeConfig().public
  const { origin } = useRequestURL()
  return computed(() => new URL(`${apiBase}/${page}/${user.value?.username}`, origin).href)
}
