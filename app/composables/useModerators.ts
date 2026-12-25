/** Moderators of the chat of the signed-in user, from `/users/me/moderators`. */
export function useModerators() {
  const api = useSessionApi()
  const path = '/users/me/moderators'
  const load = () => api<UserSummary[]>(path)
  const { data: items, error } = useAsyncData('moderators', load, { default: () => [] })

  /** After a failure the old list stays, while `refresh` would clear it. */
  async function reload() {
    try {
      items.value = await load()
      error.value = undefined
    } catch (failure) {
      error.value = createError(failure as Error)
    }
  }

  async function add(username: string) {
    await api(path, { method: 'POST', body: { username } })
    await reload()
  }

  async function remove(id: string) {
    try {
      await api(`${path}/${id}`, { method: 'DELETE' })
    } finally {
      // Refused when another tab has done it first.
      await reload()
    }
  }

  return { items, error, add, remove }
}
