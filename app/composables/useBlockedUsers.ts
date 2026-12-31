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

  const unblock = (user: UserSummary) => takeOut(items, user, () => send(`${path}/${user.id}`, { method: 'DELETE' }))

  return { items, error, block, unblock }
}
