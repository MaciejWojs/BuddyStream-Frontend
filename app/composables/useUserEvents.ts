/** Passes on what comes from `GET /events`, for as long as the component is mounted. Needs a signed-in user. */
export function useUserEvents() {
  const notifications = useNotificationsStore()
  const alertQueueChanges = useAlertQueueChanges()
  const processedImages = useProcessedImages()
  const streamChanges = useStreamChanges()

  useServerEvents('/events', {
    alert_queue: ({ data }) => alertQueueChanges.emit(parseResponse(alertQueueSchema, JSON.parse(data))),
    image_processed: ({ data }) => processedImages.emit(parseResponse(imageProcessedSchema, JSON.parse(data))),
    own_stream_changed: () => streamChanges.emit(),
    stream_started: ({ data }) => {
      notifications.add(parseResponse(streamStartedSchema, JSON.parse(data)))
      streamChanges.emit()
    }
  })
}
