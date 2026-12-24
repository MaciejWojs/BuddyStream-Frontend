/** Moderators of the chat of the signed-in user, from `/users/me/moderators`. */
export function useModerators() {
  const api = useSessionApi()
  const path = '/users/me/moderators'
  const { data: items, refresh } = useAsyncData('moderators', () => api<UserSummary[]>(path), { default: () => [] })

  async function add(username: string) {
    await api(path, { method: 'POST', body: { username } })
    await refresh()
  }

  async function remove(id: string) {
    try {
      await api(`${path}/${id}`, { method: 'DELETE' })
    } finally {
      // Refused when another tab has done it first.
      await refresh()
    }
  }

  return { items, add, remove }
}
