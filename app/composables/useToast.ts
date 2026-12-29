/** Shows a message for some time, and longer while somebody has the focus or the pointer on it. */
export function useToast(element: Readonly<Ref<HTMLElement | null>>, duration: number) {
  const { isPending, start, stop } = useTimeoutFn(
    () => {
      if (element.value?.matches(':focus-within, :hover')) start()
    },
    duration,
    { immediate: false }
  )
  return { shown: isPending, show: start, hide: stop }
}
