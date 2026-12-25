/** The statistics of the user's own live stream, from `GET /statistics/live`. A new event comes every few seconds. */
export function useLiveStatistics() {
  /** Those of the last stream stay after it ends. */
  const statistics = useRemembered<LiveStatistics>('live-statistics')
  const status = ref<'connecting' | 'live' | 'not_live'>('connecting')

  useServerEvents(
    '/statistics/live',
    {
      statistics: ({ data }) => {
        const update = JSON.parse(data) as LiveStatistics | null
        if (update) statistics.value = update
        status.value = update ? 'live' : 'not_live'
      }
    },
    () => {
      status.value = 'connecting'
    }
  )

  return { statistics, status }
}
