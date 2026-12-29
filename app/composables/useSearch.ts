/** `GET /search?q=` */
export function useSearch() {
  const { read } = useApi()
  return (q: string) => read('/search', searchResultsSchema, { query: { q } })
}
