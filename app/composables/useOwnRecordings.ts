/** All recordings of the signed-in user, from `/users/me/recordings`. New ones are private. */
export function useOwnRecordings() {
  const { read, send } = useSessionApi()
  const load = () => read('/users/me/recordings', ownRecordingsSchema)

  const { data: items, error, refresh } = useAsyncData('own-recordings', load)
  // Nothing tells the page that a recording is ready.
  usePolling(items, load)

  async function change(id: string, isPublic: boolean) {
    await send(`/streams/${id}/recording`, { method: 'PATCH', body: { public: isPublic } })
    await refresh()
  }

  /** Also deletes the files. */
  async function remove(id: string) {
    await send(`/streams/${id}/recording`, { method: 'DELETE' })
    await refresh()
  }

  return { items, error, change, remove }
}
