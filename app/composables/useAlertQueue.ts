/** Changes of the user's own queue. The events come through `useNotifications`, which is on every page. */
export const useAlertQueueChanges = () => useEventBus<AlertQueue>('alert-queue')

/** The alert that OBS is showing and those that wait, kept up to date. */
export function useAlertQueue() {
  const { data: queue } = useAsyncData('alert-queue', useAlertsApi().getQueue, { server: false })
  const stop = useAlertQueueChanges().on(changed => {
    queue.value = changed
  })
  onScopeDispose(stop)
  return queue
}
