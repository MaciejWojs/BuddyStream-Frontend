/** All recordings of the signed-in user, from `/users/me/recordings`. New ones are private. */
export function useOwnRecordings() {
  const { read, send } = useSessionApi()
  /** Until the backend has deleted them, it still lists them. */
  const removed = new Set<string>()
  async function load() {
    const recordings = await read('/users/me/recordings', ownRecordingsSchema)
    return recordings.filter(({ id }) => !removed.has(id))
  }

  const { data: items, error } = useAsyncData('own-recordings', load, { default: () => [] })
  // Nothing tells the page that a recording is ready.
  usePolling(items, load)

  /** Shown at once, and taken back when the backend refuses. */
  async function change({ id, publishedAt }: OwnRecording, isPublic: boolean) {
    const show = (date: string | null) => {
      items.value = items.value.map(item => (item.id === id ? { ...item, publishedAt: date } : item))
    }
    show(isPublic ? new Date().toISOString() : null)
    try {
      await send(`/streams/${id}/recording`, { method: 'PATCH', body: { public: isPublic } })
    } catch (error) {
      show(publishedAt)
      throw error
    }
  }

  /** Also deletes the files. */
  async function remove(item: OwnRecording) {
    removed.add(item.id)
    try {
      await takeOut(items, item, () => send(`/streams/${item.id}/recording`, { method: 'DELETE' }))
    } catch (error) {
      removed.delete(item.id)
      throw error
    }
  }

  return { items, error, change, remove }
}
