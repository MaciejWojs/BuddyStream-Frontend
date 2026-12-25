const RETRY_MS = 10_000

/**
 * Who went live, from `GET /events`, for as long as the component is mounted. Needs a signed-in user.
 * The backend does not store the events yet, so the list starts empty after every reload.
 */
export function useNotifications() {
  const { apiBase, mocks } = useRuntimeConfig().public
  const { user } = storeToRefs(useUserStore())
  const refresh = useRefresh()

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

  let source: EventSource | undefined
  const { start: retryLater } = useTimeoutFn(renew, RETRY_MS, { immediate: false })

  function open() {
    let opened = false
    const current = (source = new EventSource(`${apiBase}/events`, { withCredentials: true }))
    current.onopen = () => {
      opened = true
    }
    current.addEventListener('stream_started', ({ data, lastEventId }: MessageEvent<string>) => {
      const { streamId, title, startedAt, owner } = JSON.parse(data) as StreamStarted
      add({ id: lastEventId, read: false, createdAt: startedAt, stream: { id: streamId, title, owner } })
    })
    current.onerror = () => {
      // Otherwise the browser connects again by itself.
      if (current.readyState !== EventSource.CLOSED) return
      if (opened) renew()
      else retryLater()
    }
  }

  // The events end together with the access token, and the browser gives up once the old token is refused.
  async function renew() {
    const closed = source
    try {
      await refresh()
    } catch (error) {
      const { status = 0 } = readApiError(error)
      if (status < 400 || status >= 500) retryLater()
      return
    }
    // Unmounted in the meantime.
    if (source === closed) open()
  }

  const { start: showLateSample } = useTimeoutFn(
    async () => {
      const { lateNotification } = await import('~/mocks/data')
      add({ ...lateNotification, createdAt: new Date().toISOString() })
    },
    RETRY_MS,
    { immediate: false }
  )

  async function showSamples() {
    const { notifications } = await import('~/mocks/data')
    if (!items.value.length) items.value = structuredClone(notifications)
    showLateSample()
  }

  onMounted(mocks ? showSamples : open)
  onBeforeUnmount(() => {
    source?.close()
    source = undefined
  })

  return { items, unread, latest, markAllRead }
}
