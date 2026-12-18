/** Pages that need an account. */
export default defineNuxtRouteMiddleware(() => {
  if (!useUserStore().isLoggedIn) return navigateTo('/login')
})
