export function useRecordingsApi() {
  const { read } = useApi()

  return {
    /** Newest first. */
    list: () => read('/recordings', recordingsSchema),
    get: (id: string) => read(`/recordings/${id}`, recordingDetailsSchema)
  }
}
