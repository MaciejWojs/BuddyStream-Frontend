/** `GET /statistics/months`. `null` before the first answer. */
export function useStreamMonths() {
  const api = useSessionApi()
  const months = useRemembered<StreamMonth[]>('stream-months')

  async function load() {
    months.value = await api<StreamMonth[]>('/statistics/months').catch(() => months.value)
  }
  onMounted(load)

  return { months, load }
}
