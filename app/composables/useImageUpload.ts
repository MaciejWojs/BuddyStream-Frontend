const TIMEOUT_MS = 60_000

/** Images that the backend is done with. The events come through `useNotifications`, which is on every page. */
export const useProcessedImages = () => useEventBus<ProcessedImage>('processed-images')

/** Sends an image and waits for its sizes, which the backend makes after it has answered. */
export function useImageUpload() {
  const processedImages = useProcessedImages()

  return async (context: ProcessedImage['context'], send: () => Promise<unknown>) => {
    const { promise, resolve } = Promise.withResolvers<ProcessedImage['image'] | void>()
    const timer = setTimeout(resolve, TIMEOUT_MS)
    // Before sending, because the event may be faster than the answer.
    const stop = processedImages.on(processed => {
      if (processed.context.kind === context.kind && processed.context.alert === context.alert) resolve(processed.image)
    })
    try {
      await send()
      const image = await promise
      if (!image) throw createError({ data: { code: image === null ? 'image.unreadable' : 'image.late' } })
      return image
    } finally {
      stop()
      clearTimeout(timer)
    }
  }
}
