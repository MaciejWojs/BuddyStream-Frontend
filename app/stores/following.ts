/**
 * Channels that the signed-in user follows. MOCK: the backend can follow and unfollow
 * (`POST` and `DELETE /users/:userId/follow`), but it cannot list them and does not know the sample users.
 */
export const useFollowingStore = defineStore('following', () => {
  const api = useSampleApi()
  const items = ref<ChannelSummary[]>([])
  const ids = computed(() => items.value.map(({ owner }) => owner.id))

  async function load() {
    items.value = await api<ChannelSummary[]>('/users/me/following')
  }

  async function toggle(userId: string) {
    await api(`/users/${userId}/follow`, { method: ids.value.includes(userId) ? 'DELETE' : 'POST' })
    await load()
  }

  return { ids, items, load, toggle }
})
