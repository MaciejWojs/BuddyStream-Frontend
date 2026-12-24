const RETRY_MS = 10_000

interface ServerEvent {
  name: string
  data: string
  id: string
}

/**
 * Server-Sent Events of the backend, for as long as the component is mounted. Needs a signed-in user.
 * All tabs share one connection, because over HTTP/1.1 a browser opens at most six to one server. The tab with the lock
 * has the connection and passes the events on. When it closes, the browser gives the lock to the next one.
 */
export function useServerEvents(
  path: string,
  listeners: Record<string, (event: ServerEvent) => void>,
  onLost?: () => void
) {
  const { apiBase, mocks } = useRuntimeConfig().public
  const refresh = useRefresh()
  // Per user, so that a tab left open by the previous one does not get the events.
  const name = `events:${useUserStore().user!.id}:${path}`

  let source: EventSource | undefined
  let channel: BroadcastChannel | undefined
  let release: (() => void) | undefined
  const waiting = new AbortController()
  const { start: retryLater } = useTimeoutFn(renew, RETRY_MS, { immediate: false })

  function receive(event: ServerEvent | null) {
    if (event) listeners[event.name]?.(event)
    else onLost?.()
  }

  /** `null` says that the connection is lost. */
  function share(event: ServerEvent | null) {
    receive(event)
    channel?.postMessage(event)
  }

  function open() {
    let opened = false
    const current = (source = new EventSource(`${apiBase}${path}`, { withCredentials: true }))
    current.onopen = () => {
      opened = true
    }
    for (const name of Object.keys(listeners)) {
      current.addEventListener(name, ({ data, lastEventId }: MessageEvent<string>) =>
        share({ name, data, id: lastEventId })
      )
    }
    current.onerror = () => {
      share(null)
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
      // Signed out. A tab where the user signs in again must not wait for this one.
      else release?.()
      return
    }
    // Unmounted in the meantime.
    if (source === closed) open()
  }

  function connect() {
    channel = new BroadcastChannel(name)
    channel.onmessage = ({ data }) => receive(data)
    navigator.locks
      .request(name, { signal: waiting.signal }, () => {
        open()
        return new Promise<void>(resolve => {
          release = resolve
        })
      })
      // Unmounted while waiting for the lock.
      .catch(() => {})
  }

  if (!mocks) onMounted(connect)
  onBeforeUnmount(() => {
    source?.close()
    source = undefined
    release?.()
    waiting.abort()
    channel?.close()
  })
}
