import type { FetchError } from 'ofetch'
import { lateNotification, notifications } from '~/mocks/data'

export interface UserNotification {
  id: string
  read: boolean
  createdAt: string
  stream: Pick<StreamSummary, 'id' | 'title' | 'owner'>
}

/** Data of the `stream_started` event. */
interface StreamStarted {
  streamId: string
  title: string
  startedAt: string
  owner: UserSummary
}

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
  const items = useState<UserNotification[]>(`notifications-${user.value!.id}`, () =>
    mocks ? structuredClone(notifications) : []
  )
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
      const { status = 0 } = error as FetchError
      if (status < 400 || status >= 500) retryLater()
      return
    }
    // Unmounted in the meantime.
    if (source === closed) open()
  }

  if (mocks) useTimeoutFn(() => add({ ...lateNotification, createdAt: new Date().toISOString() }), RETRY_MS)
  else onMounted(open)
  onBeforeUnmount(() => {
    source?.close()
    source = undefined
  })

  return { items, unread, latest, markAllRead }
}
