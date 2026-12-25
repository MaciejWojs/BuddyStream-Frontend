interface SearchResults {
  channels: ChannelSummary[]
  streams: StreamSummary[]
  /** MOCK: the backend has no recordings yet. */
  recordings?: Recording[]
}

/** `GET /search?q=` */
export function useSearch() {
  const api = useApi()
  return (q: string) => api<SearchResults>('/search', { query: { q } })
}
