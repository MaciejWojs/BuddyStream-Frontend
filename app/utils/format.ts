const plural = new Intl.PluralRules('pl')

/** `1 284`, also for four digits, which Polish formatting leaves together by default. */
export function formatNumber(value: number) {
  return value.toLocaleString('pl', { useGrouping: 'always' })
}

export function formatViewers(count: number) {
  return `${formatNumber(count)} ${count === 1 ? 'widz' : 'widzów'}`
}

export function formatFollowers(count: number) {
  return `${formatNumber(count)} ${count === 1 ? 'obserwujący' : 'obserwujących'}`
}

export function formatRecordings(count: number) {
  const form = { one: 'nagranie', few: 'nagrania' }[plural.select(count) as 'one' | 'few'] ?? 'nagrań'
  return `${formatNumber(count)} ${form}`
}

/** Seconds as `1:42:10`. */
export function formatDuration(seconds: number) {
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad((seconds / 60) % 60)}:${pad(seconds % 60)}`
}
