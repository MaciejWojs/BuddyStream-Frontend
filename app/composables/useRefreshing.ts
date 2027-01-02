const REFRESH_MS = 10_000

/** A stream of the user or of somebody they follow has changed. The events come through `useUserEvents`. */
export const useStreamChanges = () => useEventBus<void>('stream-changes')

/**
 * Runs `load` at once when a stream changes or the user comes back to the tab, where the browser slows timers down, and
 * every few seconds for what no event tells about.
 */
export function useRefreshing(load: () => unknown, interval: MaybeRefOrGetter<number> = REFRESH_MS) {
  // On the server nothing would take the listener away.
  if (import.meta.server) return
  const { resume } = useIntervalFn(load, interval)
  function refresh() {
    load()
    // Counts from now.
    resume()
  }
  const visibility = useDocumentVisibility()
  watch(visibility, state => {
    if (state === 'visible') refresh()
  })
  onScopeDispose(useStreamChanges().on(refresh))
}
