/** Moderators of the chat of the signed-in user. MOCK, the backend has no such endpoints yet. */
export function useModerators() {
  const api = useSampleApi()
  const path = '/users/me/moderators'
  const { data: items, refresh } = useAsyncData('moderators', () => api<UserSummary[]>(path), { default: () => [] })

  /** Returns false if there is no such user. */
  async function add(username: string) {
    const added = await api<UserSummary | null>(path, { method: 'POST', body: { username } })
    await refresh()
    return !!added
  }

  async function remove(id: string) {
    await api(`${path}/${id}`, { method: 'DELETE' })
    await refresh()
  }

  return { items, add, remove }
}
