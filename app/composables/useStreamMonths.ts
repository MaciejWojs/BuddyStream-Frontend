/** `GET /statistics/months`. `null` before the first answer. */
export function useStreamMonths() {
  const { read } = useSessionApi()
  const months = useRemembered<StreamMonth[]>('stream-months')

  async function load() {
    try {
      months.value = await read('/statistics/months', streamMonthsSchema)
    } catch {
      // Those from before stay.
    }
  }
  onMounted(load)

  return { months, load }
}
