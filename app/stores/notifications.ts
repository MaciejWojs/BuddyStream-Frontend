/** Who went live, also while the user was away, from `GET /notifications`. New ones come through `useUserEvents`. */
export const useNotificationsStore = defineStore('notifications', () => {
  const { read, send } = useSessionApi()
  const { user } = storeToRefs(useUserStore())
  const items = ref<UserNotification[]>([])
  const unread = computed(() => items.value.filter(({ isRead }) => !isRead).length)
  /** The one that came last while the page was open. */
  const latest = shallowRef<StartedStream>()

  // The next user of this tab must not see them.
  watch(
    () => user.value?.id,
    () => {
      items.value = []
      latest.value = undefined
    },
    { flush: 'sync' }
  )

  /** After a failure the old list stays. */
  async function load() {
    try {
      items.value = await read('/notifications', notificationsSchema)
    } catch {
      // The page works without the list as well.
    }
  }

  function add(stream: StartedStream) {
    items.value = [{ ...stream, isRead: false }, ...items.value.filter(({ streamId }) => streamId !== stream.streamId)]
    latest.value = stream
  }

  /** After a failure they stay new, and closing the list tries again. */
  async function markAllRead() {
    if (!unread.value) return
    const seen = new Set(items.value.map(({ streamId }) => streamId))
    try {
      await send('/notifications/read', { method: 'PUT' })
    } catch {
      return
    }
    items.value = items.value.map(item => (seen.has(item.streamId) ? { ...item, isRead: true } : item))
  }

  return { items, unread, latest, load, add, markAllRead }
})
