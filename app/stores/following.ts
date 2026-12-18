import { channels, following } from '~/mocks/data'

/**
 * Channels that the signed-in user follows. MOCK: the backend can follow and unfollow
 * (`POST` and `DELETE /users/:userId/follow`), but it cannot list them and does not know the sample users.
 */
export const useFollowingStore = defineStore('following', () => {
  const ids = ref(following.map(({ id }) => id))
  const items = computed(() => channels.filter(({ owner }) => ids.value.includes(owner.id)))

  function toggle(userId: string) {
    ids.value = ids.value.includes(userId) ? ids.value.filter(id => id !== userId) : [...ids.value, userId]
  }

  return { ids, items, toggle }
})
