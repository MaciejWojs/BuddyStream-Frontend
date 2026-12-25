const LATE_SAMPLE_MS = 10_000

/**
 * Who went live, from `GET /events`, for as long as the component is mounted. Needs a signed-in user.
 * The backend does not store the events yet, so the list starts empty after every reload.
 */
export function useNotifications() {
  const { mocks } = useRuntimeConfig().public
  const { user } = storeToRefs(useUserStore())

  // Per user, so that the next one to sign in does not see them.
  const items = useState<UserNotification[]>(`notifications-${user.value!.id}`, () => [])
  const unread = computed(() => items.value.filter(({ read }) => !read).length)
  /** The one that came last while the page was open. */
  const latest = shallowRef<UserNotification>()

  function add(notification: UserNotification) {
    items.value.unshift(notification)
    latest.value = notification
  }

  function markAllRead() {
    for (const item of items.value) item.read = true
  }

  useServerEvents('/events', {
    stream_started: ({ data, lastEventId }) => {
      const { streamId, title, startedAt, owner } = JSON.parse(data) as StreamStarted
      add({ id: lastEventId, read: false, createdAt: startedAt, stream: { id: streamId, title, owner } })
    }
  })

  const { start: showLateSample } = useTimeoutFn(
    async () => {
      const { lateNotification } = await import('~/mocks/data')
      add({ ...lateNotification, createdAt: new Date().toISOString() })
    },
    LATE_SAMPLE_MS,
    { immediate: false }
  )

  async function showSamples() {
    const { notifications } = await import('~/mocks/data')
    if (!items.value.length) items.value = structuredClone(notifications)
    showLateSample()
  }

  if (mocks) onMounted(showSamples)

  return { items, unread, latest, markAllRead }
}
