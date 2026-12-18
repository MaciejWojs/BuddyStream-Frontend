/** Pages that make no sense once signed in. */
export default defineNuxtRouteMiddleware(() => {
  if (useUserStore().isLoggedIn) return navigateTo('/')
})
