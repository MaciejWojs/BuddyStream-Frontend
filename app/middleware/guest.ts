/** Pages that make no sense once signed in. Inside the app the person stays where they are. */
export default defineNuxtRouteMiddleware(() => {
  if (useUserStore().isLoggedIn) return import.meta.server ? navigateTo('/') : abortNavigation()
})
