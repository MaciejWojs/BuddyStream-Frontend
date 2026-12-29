/** Signing in and out. The backend keeps the session in cookies. */
export function useAuthApi() {
  const api = useApi()
  const sessionApi = useSessionApi()

  return {
    getUser: () => sessionApi.read('/auth/me', userSchema),
    login: (body: LoginBody) => api.send('/auth/login', { method: 'POST', body }),
    /** Does not sign in. */
    register: (body: RegisterBody) => api.send('/auth/register', { method: 'POST', body }),
    // An expired session is answered with an error, but it is signed out all the same.
    logout: () => api.send('/auth/logout', { method: 'POST', ignoreResponseError: true })
  }
}
