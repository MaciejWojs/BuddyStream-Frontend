/**
 * Address of a page that the signed-in user puts over their picture in OBS. The backend serves it. OBS has no cookies of
 * the site, so the address carries the language.
 */
export function useOverlayAddress(page: 'alerts' | 'chat') {
  const { user } = storeToRefs(useUserStore())
  const { apiBase } = useRuntimeConfig().public
  const { origin } = useRequestURL()
  const { locale } = useI18n()
  return computed(() => new URL(`${apiBase}/${page}/${user.value?.username}?lang=${locale.value}`, origin).href)
}
