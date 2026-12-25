interface SearchResults {
  channels: ChannelSummary[]
  streams: StreamSummary[]
  recordings: Recording[]
}

/** `GET /search?q=`. MOCK, the backend has no such endpoint yet. */
export function useSearch() {
  const api = useSampleApi()
  return (q: string) => api<SearchResults>('/search', { query: { q } })
}
