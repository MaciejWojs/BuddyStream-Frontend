interface Message {
  text: string
  undo?: () => Promise<unknown>
}

interface Outcome {
  /** What went wrong, for the user. */
  describe: (error: unknown) => string
  undo?: Message['undo']
}

/** A short message at the bottom of the page, for what happened away from a form. Shown by `AppSnackbar`. */
export function useSnackbar() {
  // An object, so that the same text can be shown again.
  const message = useState<Message | null>('snackbar', () => null)

  function show(text: string) {
    message.value = { text }
  }

  /** For a change that the page shows before the backend agrees to it, and takes back when it fails. */
  async function announce(text: string, change: Promise<unknown>, { describe, undo }: Outcome) {
    // Undone only after it is done.
    message.value = { text, undo: undo && (() => change.then(undo, () => {})) }
    try {
      await change
    } catch (error) {
      show(describe(error))
    }
  }

  return { message, show, announce }
}
