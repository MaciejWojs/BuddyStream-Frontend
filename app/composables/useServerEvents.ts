const RETRY_MS = 10_000

type Listener = (event: MessageEvent<string>) => void

/**
 * Server-Sent Events of the backend, for as long as the component is mounted. Needs a signed-in user.
 * Renews the session when it expires.
 */
export function useServerEvents(path: string, listeners: Record<string, Listener>, onLost?: () => void) {
  const { apiBase, mocks } = useRuntimeConfig().public
  const refresh = useRefresh()

  let source: EventSource | undefined
  const { start: retryLater } = useTimeoutFn(renew, RETRY_MS, { immediate: false })

  function open() {
    let opened = false
    const current = (source = new EventSource(`${apiBase}${path}`, { withCredentials: true }))
    current.onopen = () => {
      opened = true
    }
    for (const [name, listener] of Object.entries(listeners)) current.addEventListener(name, listener as EventListener)
    current.onerror = () => {
      onLost?.()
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

  if (!mocks) onMounted(open)
  onBeforeUnmount(() => {
    source?.close()
    source = undefined
  })
}
