/** Keeps `data` up to date. After a failure the old value stays, while `refresh` would clear it. */
export function usePolling<T>(data: Ref<T>, read: () => Promise<T>, interval?: MaybeRefOrGetter<number>) {
  useRefreshing(async () => {
    try {
      data.value = await read()
    } catch {
      // The next one may work.
    }
  }, interval)
}
