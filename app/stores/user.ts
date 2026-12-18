export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = computed(() => user.value !== null)

  const fetchMe = useMe()
  const sendLogin = useLogin()
  const sendRegister = useRegister()
  const sendLogout = useLogout()

  /** Reads the user from the session cookies. Without a valid session there is none. */
  async function load() {
    user.value = await fetchMe().catch(() => null)
  }

  async function login(body: LoginBody) {
    await sendLogin(body)
    await load()
  }

  async function register(body: RegisterBody) {
    await sendRegister(body)
    await login(body)
  }

  async function logout() {
    await sendLogout()
    user.value = null
  }

  return { user, isLoggedIn, load, login, register, logout }
})
