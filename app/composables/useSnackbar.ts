/** A short message at the bottom of the page, for what went wrong away from a form. Shown by `AppSnackbar`. */
export function useSnackbar() {
  // An object, so that the same text can be shown again.
  const message = useState<{ text: string } | null>('snackbar', () => null)

  function show(text: string) {
    message.value = { text }
  }

  return { message, show }
}
