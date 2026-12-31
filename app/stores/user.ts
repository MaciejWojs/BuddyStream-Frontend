export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = computed(() => user.value !== null)

  const auth = useAuthApi()
  const { $i18n } = useNuxtApp()

  /** Reads the user from the session cookies. Without a valid session there is none. */
  async function load() {
    user.value = await auth.getUser().catch(() => null)
    // The one they have chosen, maybe on another device.
    const language = user.value?.settings.language
    if (language && language !== $i18n.locale.value) await $i18n.setLocale(language)
  }

  async function login(body: LoginBody) {
    await auth.login(body)
    await load()
  }

  async function register(body: RegisterBody) {
    await auth.register(body)
    await login(body)
  }

  async function logout() {
    await auth.logout()
    user.value = null
  }

  return { user, isLoggedIn, load, login, register, logout }
})
