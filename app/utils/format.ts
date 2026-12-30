/** `1 284`, also for four digits, which Polish formatting leaves together by default. */
export function formatNumber(value: number) {
  return value.toLocaleString(getLanguage(), { useGrouping: 'always' })
}

export const formatViewers = (count: number) => translateCount('count.viewers', count)
export const formatFollowers = (count: number) => translateCount('count.followers', count)
export const formatMessages = (count: number) => translateCount('count.messages', count)
export const formatStreams = (count: number) => translateCount('count.streams', count)

/** Milliseconds as `1 godz. 30 min`. */
export function formatLength(ms: number) {
  const minutes = Math.round(ms / 60_000)
  const hours = Math.floor(minutes / 60)
  return [
    hours && translate('count.hours', { n: hours }),
    (minutes % 60 || !hours) && translate('count.minutes', { n: minutes % 60 })
  ]
    .filter(Boolean)
    .join(' ')
}

/** Seconds as `1:42:10`. */
export function formatDuration(seconds: number) {
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad((seconds / 60) % 60)}:${pad(seconds % 60)}`
}
