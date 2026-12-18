/** Loads the user once, during SSR, before the other middleware and the page need it. */
export default defineNuxtRouteMiddleware(async () => {
  if (useCookie('refreshToken').value || useRuntimeConfig().public.mocks) await callOnce('session', useUserStore().load)
})
