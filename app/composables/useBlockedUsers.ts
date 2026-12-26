/** Accounts that administrators have blocked, from `/users/blocked`. */
export function useBlockedUsers() {
  const api = useSessionApi()
  const path = '/users/blocked'

  async function load() {
    const response = await api<UserSummary[]>(path)
    return parseResponse(userSummarySchema.array(), response)
  }

  const {
    data: items,
    error,
    refresh
  } = useAsyncData('blocked-users', load, {
    default: () => [] as UserSummary[]
  })

  async function block(username: string) {
    await api(path, { method: 'POST', body: { username } })
    await refresh()
  }

  async function unblock(id: string) {
    await api(`${path}/${id}`, { method: 'DELETE' })
    await refresh()
  }

  return { items, error, block, unblock }
}
