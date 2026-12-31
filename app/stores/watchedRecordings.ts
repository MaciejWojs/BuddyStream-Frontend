import { skipHydrate } from 'pinia'

const LIMIT = 5
/** Shorter than that is not worth asking about. */
const MARGIN_SECONDS = 10

interface WatchedRecording {
  id: string
  /** Where the user stopped watching. */
  seconds: number
}

/** The last recordings that the user has not finished, newest first. Only this browser remembers them. */
export const useWatchedRecordingsStore = defineStore('watched-recordings', () => {
  const { user } = storeToRefs(useUserStore())
  const items = useLocalStorage<WatchedRecording[]>(() => `watched-recordings:${user.value?.id ?? 'guest'}`, [], {
    flush: 'sync'
  })

  /** Second to continue from, or 0. */
  const getPosition = (id: string) => items.value.find(item => item.id === id)?.seconds ?? 0

  function save(id: string, seconds: number, duration: number) {
    const others = items.value.filter(item => item.id !== id)
    const unfinished = seconds >= MARGIN_SECONDS && seconds <= duration - MARGIN_SECONDS
    items.value = unfinished ? [{ id, seconds: Math.floor(seconds) }, ...others].slice(0, LIMIT) : others
  }

  // The server knows nothing about them, so its state must not replace them.
  return { items: skipHydrate(items), getPosition, save }
})
