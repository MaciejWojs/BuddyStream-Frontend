export function useStreamsApi() {
  const api = useApi()
  const { send } = useSessionApi()

  return {
    /** Everything that is live, most watched first. */
    list: () => api.read('/streams', liveStreamsSchema),
    get: (id: string) => api.read(`/streams/${id}`, streamDetailsSchema),
    /** Works also while the stream is live. */
    change: (id: string, body: StreamBody) => send(`/streams/${id}`, { method: 'PATCH', body }),
    /** Use it with `useImageUpload`. */
    changeThumbnail: (id: string, image: File) =>
      send(`/streams/${id}/thumbnail`, { method: 'PUT', body: createImageForm(image) }),
    /** Shows a live stream to everybody. */
    publish: (id: string) => send(`/streams/${id}/publish`, { method: 'POST' }),
    /** For administrators. Replaces the key of the streamer too. */
    end: (id: string) => send(`/streams/${id}/end`, { method: 'POST' })
  }
}
