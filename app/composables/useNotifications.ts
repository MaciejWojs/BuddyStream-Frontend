const LATE_SAMPLE_MS = 10_000
const LIMIT = 50

/**
 * Who went live, from `GET /events`, for as long as the component is mounted. Needs a signed-in user.
 * The backend does not store the events yet, so only this tab remembers them.
 */
export function useNotifications() {
  const { mocks } = useRuntimeConfig().public

  const remembered = useRemembered<UserNotification[]>('notifications')
  const items = computed(() => remembered.value ?? [])
  const unread = computed(() => items.value.filter(({ read }) => !read).length)
  /** The one that came last while the page was open. */
  const latest = shallowRef<UserNotification>()

  function add(notification: UserNotification) {
    remembered.value = [notification, ...items.value].slice(0, LIMIT)
    latest.value = notification
  }

  function markAllRead() {
    remembered.value = items.value.map(item => ({ ...item, read: true }))
  }

  useServerEvents('/events', {
    stream_started: ({ data, id }) => {
      const { streamId, title, startedAt, owner } = JSON.parse(data) as StreamStarted
      add({ id, read: false, createdAt: startedAt, stream: { id: streamId, title, owner } })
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
    if (!items.value.length) remembered.value = notifications
    showLateSample()
  }

  if (mocks) onMounted(showSamples)

  return { items, unread, latest, markAllRead }
}
