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

export function formatMessages(count: number) {
  return `${formatNumber(count)} ${count === 1 ? 'wiadomość' : 'wiadomości'}`
}

export function formatStreams(count: number) {
  const form = { one: 'transmisja', few: 'transmisje' }[plural.select(count) as 'one' | 'few'] ?? 'transmisji'
  return `${formatNumber(count)} ${form}`
}

/** Milliseconds as `1 godz. 30 min`. */
export function formatLength(ms: number) {
  const minutes = Math.round(ms / 60_000)
  const hours = Math.floor(minutes / 60)
  return [hours && `${hours} godz.`, (minutes % 60 || !hours) && `${minutes % 60} min`].filter(Boolean).join(' ')
}

/** Seconds as `1:42:10`. */
export function formatDuration(seconds: number) {
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad((seconds / 60) % 60)}:${pad(seconds % 60)}`
}
