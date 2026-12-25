/** Reads `data` again and again. After a failure the old value stays, while `refresh` would clear it. */
export function usePolling<T>(data: Ref<T>, read: () => Promise<T>, interval: MaybeRefOrGetter<number> = 30_000) {
  useIntervalFn(async () => {
    try {
      data.value = await read()
    } catch {
      // The next one may work.
    }
  }, interval)
}
