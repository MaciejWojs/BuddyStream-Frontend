/** Channels that the signed-in user follows, from `GET /users/me/following`. */
export const useFollowingStore = defineStore('following', () => {
  const api = useSessionApi()
  const items = ref<ChannelSummary[]>([])
  const ids = computed(() => items.value.map(({ owner }) => owner.id))

  async function load() {
    items.value = await api<ChannelSummary[]>('/users/me/following')
  }

  /** `POST` or `DELETE /users/:userId/follow` */
  async function toggle(userId: string) {
    try {
      await api(`/users/${userId}/follow`, { method: ids.value.includes(userId) ? 'DELETE' : 'POST' })
    } finally {
      // Refused when another tab has done it first.
      await load()
    }
  }

  return { ids, items, load, toggle }
})
