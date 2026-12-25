/** `GET /statistics/months` */
export function useStreamMonths() {
  const api = useSessionApi()
  return () => api<StreamMonth[]>('/statistics/months')
}
