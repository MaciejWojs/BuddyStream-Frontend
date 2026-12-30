const LIMIT = 50

/**
 * Who went live, from `GET /events`, for as long as the component is mounted. Needs a signed-in user.
 * The backend does not store the events yet, so only this tab remembers them.
 */
export function useNotifications() {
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

  const alertQueueChanges = useAlertQueueChanges()
  const processedImages = useProcessedImages()
  useServerEvents('/events', {
    alert_queue: ({ data }) => alertQueueChanges.emit(parseResponse(alertQueueSchema, JSON.parse(data))),
    image_processed: ({ data }) => processedImages.emit(parseResponse(imageProcessedSchema, JSON.parse(data))),
    stream_started: ({ data, id }) => {
      const { streamId, title, startedAt, owner } = parseResponse(streamStartedSchema, JSON.parse(data))
      add({ id, read: false, createdAt: startedAt, stream: { id: streamId, title, owner } })
    }
  })

  return { items, unread, latest, markAllRead }
}
