export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = computed(() => user.value !== null)

  const auth = useAuthApi()

  /** Reads the user from the session cookies. Without a valid session there is none. */
  async function load() {
    user.value = await auth.getUser().catch(() => null)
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
