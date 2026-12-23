/** `GET /streams/:streamId`. The home page still shows sample streams, so their addresses have to work as well. */
export function useStream() {
  const { user } = storeToRefs(useUserStore())
  const api = useApi()
  const samples = useSampleApi()

  return async (id: string): Promise<StreamDetails> => {
    const sample = await samples<StreamSummary | null>(`/streams/${id}`)
    if (!sample) return api<StreamDetails>(`/streams/${id}`)
    return id === SAMPLE_OWN_STREAM && user.value ? { ...sample, owner: user.value } : sample
  }
}
