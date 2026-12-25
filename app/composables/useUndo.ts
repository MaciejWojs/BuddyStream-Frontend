interface Undo {
  text: string
  action: () => Promise<void>
}

const OFFER_MS = 8000

/** Decisions of a moderator that can be undone for a moment. Later there is `ChatModeration`. */
export function useUndo() {
  const failure = ref('')
  const undo = shallowRef<Undo>()
  const { isPending: undoable, start: offer, stop: withdraw } = useTimeoutFn(() => {}, OFFER_MS, { immediate: false })

  /** `action` returns how to undo it, or nothing. */
  async function attempt(action: () => Promise<Undo | void>) {
    failure.value = ''
    withdraw()
    try {
      undo.value = (await action()) ?? undefined
      if (undo.value) offer()
    } catch (error) {
      failure.value = describeChatError(error)
    }
  }

  const revert = () => attempt(() => undo.value!.action())

  return { failure, undo, undoable, attempt, revert }
}
