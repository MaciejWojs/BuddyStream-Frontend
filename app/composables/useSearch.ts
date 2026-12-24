/** `GET /search?q=` */
export function useSearch() {
  const api = useApi()
  return (q: string) => api<SearchResults>('/search', { query: { q } })
}
