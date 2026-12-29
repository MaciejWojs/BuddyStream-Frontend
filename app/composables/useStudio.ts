const CHECK_MS = 5000

/** The channel of the signed-in user with the stream they prepare, and what the broadcasting program needs. */
export async function useStudio() {
  const getOwnChannel = useOwnChannel()
  const own = useAsyncData('own-channel', getOwnChannel)
  const { data: channel, error } = own
  const stream = computed(() => channel.value?.stream)
  const live = computed(() => stream.value?.status === 'live')
  // Nothing tells the page that the stream has started or ended.
  usePolling(channel, getOwnChannel, CHECK_MS)

  const createChannel = useCreateChannel()
  const createStream = useCreateStream()
  const changeDetails = useChangeStreamDetails()
  const changeThumbnail = useChangeStreamThumbnail()

  /** Creates the stream, or changes the one that is there. */
  async function save(body: StreamBody) {
    if (stream.value) {
      await changeDetails(stream.value.id, body)
    } else {
      const { id } = channel.value ?? (await createChannel())
      await createStream(id, body)
    }
    channel.value = await getOwnChannel()
  }

  async function uploadThumbnail(image: File) {
    await changeThumbnail(stream.value!.id, image)
    channel.value = await getOwnChannel()
  }

  const endStream = useEndStream()
  async function end() {
    await endStream(stream.value!.id)
    channel.value = await getOwnChannel()
  }

  const getIngest = useChannelIngest()
  const ingest = ref<ChannelIngest>()
  const ingestFailure = ref('')

  async function loadIngest(channelId?: string) {
    if (!channelId) return
    try {
      ingest.value = await getIngest(channelId)
    } catch (error) {
      // The old key may no longer work.
      ingest.value = undefined
      ingestFailure.value = describeApiError(
        error,
        { 'channel.video.not_configured': 'Ten kanał nie ma jeszcze wideo, więc nie ma też klucza.' },
        'Nie udało się pobrać klucza. Odśwież stronę.'
      )
    }
  }
  // Only in the browser, so that the key is never a part of the page.
  // An administrator who ends the stream replaces the key too.
  if (import.meta.client) {
    watchImmediate([() => channel.value?.id, () => stream.value?.id], ([channelId]) => loadIngest(channelId))
  }

  await own
  // Otherwise it would look as if there were no channel yet.
  if (error.value) throw createError({ status: 500, message: 'Nie udało się pobrać kanału', fatal: true })
  return { stream, live, ingest, ingestFailure, save, uploadThumbnail, end }
}
