/** Accounts that administrators have blocked, from `/users/blocked`. */
export function useBlockedUsers() {
  const { read, send } = useSessionApi()
  const path = '/users/blocked'

  const load = () => read(path, usersSchema)

  const {
    data: items,
    error,
    refresh
  } = useAsyncData('blocked-users', load, {
    default: () => [] as UserSummary[]
  })

  async function block(username: string) {
    await send(path, { method: 'POST', body: { username } })
    await refresh()
  }

  async function unblock(id: string) {
    await send(`${path}/${id}`, { method: 'DELETE' })
    await refresh()
  }

  return { items, error, block, unblock }
}
