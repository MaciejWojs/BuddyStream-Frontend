/** Channels that the signed-in user follows, from `GET /users/me/following`. */
export const useFollowingStore = defineStore('following', () => {
  const { read, send } = useSessionApi()
  const { user } = storeToRefs(useUserStore())
  const items = ref<ChannelSummary[]>([])
  const ids = computed(() => items.value.map(({ owner }) => owner.id))

  // The next user of this tab must not see it.
  watch(
    () => user.value?.id,
    () => {
      items.value = []
    },
    { flush: 'sync' }
  )

  /** Changes that the backend has not confirmed yet. */
  const pending = new Set<string>()

  async function load() {
    const saved = await read('/users/me/following', channelSummariesSchema)
    // Without the change it could bring back the old state. The list is read again after the last one.
    if (!pending.size) items.value = saved
  }

  /** `POST` or `DELETE /users/:userId/follow`. Shown at once, and taken back when the backend refuses. */
  async function toggle(owner: UserSummary) {
    if (pending.has(owner.id)) return
    pending.add(owner.id)

    const index = ids.value.indexOf(owner.id)
    const followed = index !== -1
    const channel = items.value[index] ?? { owner, followers: 1 }
    const add = (at: number) => (items.value = items.value.toSpliced(at, 0, channel))
    const remove = () => (items.value = items.value.filter(item => item.owner.id !== owner.id))

    if (followed) remove()
    else add(items.value.length)
    try {
      await send(`/users/${owner.id}/follow`, { method: followed ? 'DELETE' : 'POST' })
    } catch (error) {
      const { code = '' } = readApiError(error)
      // Another tab has done it first.
      if (['follow.already_exists', 'follow.not_following'].includes(code)) return
      if (followed) add(index)
      else remove()
      throw error
    } finally {
      pending.delete(owner.id)
      load().catch(() => {})
    }
  }

  return { ids, items, load, toggle }
})
