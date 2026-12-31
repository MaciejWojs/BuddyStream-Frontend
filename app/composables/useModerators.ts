/** Moderators of the chat of the signed-in user, from `/users/me/moderators`. */
export function useModerators() {
  const { read, send } = useSessionApi()
  const path = '/users/me/moderators'
  const load = () => read(path, usersSchema)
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
    await send(path, { method: 'POST', body: { username } })
    await reload()
  }

  const remove = (user: UserSummary) =>
    takeOut(items, user, async () => {
      try {
        await send(`${path}/${user.id}`, { method: 'DELETE' })
      } catch (error) {
        // Another tab has done it first.
        if (readApiError(error).code !== 'role.assignment.not_found') throw error
      }
    })

  return { items, error, add, remove }
}
