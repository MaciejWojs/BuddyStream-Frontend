/** Moves the focus to the content of a new page, as the browser does when it loads one. */
export default defineNuxtPlugin(nuxtApp => {
  useRouter().afterEach((to, from, failure) => {
    // A link with a hash leads to a place on the page.
    if (nuxtApp.isHydrating || failure || to.path === from.path || to.hash) return
    nuxtApp.hooks.hookOnce('page:finish', () => document.getElementById('main')?.focus({ preventScroll: true }))
  })
})
